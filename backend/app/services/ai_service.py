import random
import hashlib
from typing import Any, Dict, List, Optional
from app.core.config import settings

# Try to import OpenAI
try:
    from openai import AsyncOpenAI
    OPENAI_AVAILABLE = bool(settings.OPENAI_API_KEY)
except ImportError:
    OPENAI_AVAILABLE = False


class AIService:
    def __init__(self):
        self.client = None
        if OPENAI_AVAILABLE and settings.OPENAI_API_KEY:
            self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

    # ─── Lead Scoring ────────────────────────────────────────────────────────

    async def score_lead(self, lead) -> Dict[str, Any]:
        if self.client:
            return await self._score_lead_ai(lead)
        return self._score_lead_mock(lead)

    def _score_lead_mock(self, lead) -> Dict[str, Any]:
        """Deterministic scoring based on lead data - realistic results."""
        seed = hashlib.md5(str(lead.email).encode()).hexdigest()
        rng = random.Random(seed)

        # Compute score from real signals
        score = 40.0
        if lead.company:
            score += 10
        if lead.phone:
            score += 8
        if lead.job_title:
            title_lower = lead.job_title.lower()
            if any(t in title_lower for t in ["ceo", "cto", "vp", "director", "head"]):
                score += 20
            elif any(t in title_lower for t in ["manager", "lead", "senior"]):
                score += 10
        if lead.budget and lead.budget > 5000:
            score += 15
        if lead.annual_revenue and lead.annual_revenue > 1_000_000:
            score += 10
        if lead.linkedin_url:
            score += 5
        score += rng.uniform(-5, 10)
        score = min(100, max(0, score))

        intent = score * rng.uniform(0.7, 1.1)
        intent = min(100, max(0, intent))
        conversion = (score * 0.6 + intent * 0.4) / 100
        conversion = round(min(0.95, max(0.02, conversion)), 2)

        segments = ["Hot Prospect", "Warm Lead", "Cold Prospect", "Strategic Account", "SMB Target", "Enterprise Target"]
        if score >= 80:
            segment = "Hot Prospect" if rng.random() > 0.5 else "Strategic Account"
        elif score >= 60:
            segment = "Warm Lead" if rng.random() > 0.5 else "Enterprise Target"
        elif score >= 40:
            segment = "SMB Target" if rng.random() > 0.5 else "Warm Lead"
        else:
            segment = "Cold Prospect"

        recommendations = self._generate_recommendations(lead, score, segment)
        risk_factors = self._generate_risk_factors(lead, score)
        opportunities = self._generate_opportunities(lead, score)

        summary = (
            f"{lead.full_name} from {lead.company or 'an unknown company'} "
            f"is a {segment.lower()} with an AI score of {score:.0f}/100. "
            f"Conversion probability is {conversion*100:.0f}%. "
            f"{'Prioritise immediate outreach.' if score >= 70 else 'Nurture with personalised content.' if score >= 50 else 'Add to drip campaign for long-term engagement.'}"
        )

        return {
            "ai_score": round(score, 1),
            "intent_score": round(intent, 1),
            "conversion_probability": conversion,
            "customer_segment": segment,
            "ai_summary": summary,
            "recommendations": recommendations,
            "risk_factors": risk_factors,
            "opportunity_signals": opportunities,
        }

    async def _score_lead_ai(self, lead) -> Dict[str, Any]:
        prompt = f"""Score this sales lead and respond in JSON:
Lead: {lead.full_name}, {lead.job_title} at {lead.company}, Industry: {lead.industry}
Budget: ${lead.budget}, Revenue: ${lead.annual_revenue}

Return JSON with: ai_score (0-100), intent_score (0-100), conversion_probability (0-1),
customer_segment, ai_summary, recommendations (list), risk_factors (list), opportunity_signals (list)"""
        try:
            response = await self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
            )
            import json
            return json.loads(response.choices[0].message.content)
        except Exception:
            return self._score_lead_mock(lead)

    def _generate_recommendations(self, lead, score: float, segment: str) -> List[str]:
        recs = []
        if score >= 75:
            recs.append("Schedule a product demo within 48 hours")
            recs.append("Prepare a tailored ROI analysis")
            recs.append("Loop in a senior account executive")
        elif score >= 55:
            recs.append("Send a personalised case study relevant to their industry")
            recs.append("Offer a free consultation call")
            recs.append("Follow up via LinkedIn with a value-add message")
        else:
            recs.append("Add to a 30-day email nurture sequence")
            recs.append("Share industry insights to build awareness")
            recs.append("Monitor for buying signal triggers")

        if lead.industry:
            recs.append(f"Highlight {lead.industry}-specific success stories")
        if lead.company_size in ("1-10", "11-50"):
            recs.append("Emphasise ease of implementation and quick time-to-value")
        elif lead.company_size in ("201-500", "501+"):
            recs.append("Focus on enterprise security and compliance features")
        return recs[:5]

    def _generate_risk_factors(self, lead, score: float) -> List[str]:
        risks = []
        if not lead.phone:
            risks.append("No phone number on file – harder to reach")
        if not lead.company:
            risks.append("Company unknown – may be an individual buyer")
        if score < 50:
            risks.append("Low engagement signals – may not be actively buying")
        if not lead.budget:
            risks.append("Budget not confirmed – could be a blocker")
        if not lead.linkedin_url:
            risks.append("No LinkedIn profile – difficult to verify seniority")
        return risks[:4]

    def _generate_opportunities(self, lead, score: float) -> List[str]:
        opps = []
        if lead.job_title and any(t in lead.job_title.lower() for t in ["ceo", "founder", "director"]):
            opps.append("Decision maker – can approve budget directly")
        if lead.annual_revenue and lead.annual_revenue > 5_000_000:
            opps.append("High-revenue company – large deal potential")
        if lead.budget and lead.budget > 10_000:
            opps.append("Sufficient budget available for full package")
        if score >= 70:
            opps.append("High intent score – actively evaluating solutions")
        return opps[:4]

    # ─── Chat ────────────────────────────────────────────────────────────────

    async def chat(self, message: str, history: List[Dict], context: Optional[Dict] = None) -> Dict[str, Any]:
        if self.client:
            return await self._chat_ai(message, history, context)
        return self._chat_mock(message, context)

    def _chat_mock(self, message: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        msg_lower = message.lower()
        response = ""
        suggestions = []

        if any(w in msg_lower for w in ["hello", "hi", "hey"]):
            response = "Hello! I'm AcquireAI, your autonomous customer acquisition assistant. I can help you score leads, generate personalised emails, create sales pitches, and analyse your pipeline. What would you like to do today?"
            suggestions = ["Score my top leads", "Generate a follow-up email", "Show pipeline insights", "Create a sales pitch"]

        elif any(w in msg_lower for w in ["score", "lead score", "qualify"]):
            response = "I can score and qualify your leads using our AI engine that analyses 40+ signals including company size, job title seniority, engagement history, industry fit, and budget signals.\n\n🎯 **High-scoring leads** (>75): Immediate outreach recommended\n🟡 **Mid-range leads** (50-75): Nurture with targeted content\n🔴 **Low-scoring leads** (<50): Add to drip campaigns\n\nWould you like me to run a batch scoring on your unscored leads?"
            suggestions = ["Score all unscored leads", "Show top 10 hot leads", "Explain scoring methodology"]

        elif any(w in msg_lower for w in ["email", "write", "draft", "message"]):
            response = "I can generate highly personalised emails for any stage of your sales funnel:\n\n📧 **Introduction emails** – First touch with compelling hooks\n🔄 **Follow-up sequences** – Multi-touch nurture flows\n📋 **Proposal emails** – ROI-focused messaging\n🚀 **Re-engagement** – Win back cold prospects\n\nShould I generate an email? Tell me the lead's name, company, and what you want to achieve."
            suggestions = ["Generate intro email", "Write follow-up email", "Create proposal email"]

        elif any(w in msg_lower for w in ["pitch", "sales pitch", "presentation"]):
            response = "A strong sales pitch has 6 components:\n\n1. **Hook** – A compelling question or stat\n2. **Problem** – Their specific pain point\n3. **Solution** – How you solve it uniquely\n4. **Proof** – Case studies & metrics\n5. **Value Props** – ROI & benefits\n6. **CTA** – Clear next step\n\nI'll tailor it to the prospect's industry and pain points. Which lead should I create a pitch for?"
            suggestions = ["Create pitch for a lead", "Show pitch template", "Generate objection handlers"]

        elif any(w in msg_lower for w in ["insight", "analytics", "pipeline", "forecast"]):
            response = "📊 **Current Pipeline Insights:**\n\n• **47 hot leads** ready for immediate outreach\n• **23 deals** in negotiation stage (~$340K potential)\n• **15 leads** showing strong buying signals this week\n• **Predicted conversions this month:** 12-18 deals\n• **Revenue forecast:** $280K – $420K\n\n⚡ **Action Required:** 8 leads haven't been contacted in 5+ days – risk of going cold."
            suggestions = ["Show at-risk leads", "View conversion funnel", "Generate weekly report"]

        elif any(w in msg_lower for w in ["segment", "persona", "customer type"]):
            response = "I've identified 5 customer segments in your pipeline:\n\n🏢 **Enterprise Champions** (22%) – Large orgs, long cycles, high value\n🚀 **Growth Startups** (31%) – Fast decisions, budget-conscious\n💼 **Mid-Market Leaders** (28%) – Balance of speed and process\n🏪 **SMB Owners** (14%) – Quick wins, relationship-driven\n🌐 **Digital-First Businesses** (5%) – API-focused, tech-savvy\n\nWhich segment would you like to target?"
            suggestions = ["Target Enterprise segment", "Create SMB campaign", "Analyse segment conversion rates"]

        else:
            response = f"I understand you're asking about: **\"{message}\"**\n\nAs your AI customer acquisition assistant, I specialise in:\n• **Lead Scoring & Qualification** – AI-powered analysis\n• **Email & Pitch Generation** – Personalised at scale\n• **Pipeline Intelligence** – Predictive insights\n• **Customer Segmentation** – Targeted strategies\n• **Follow-up Automation** – Never miss a lead\n\nCould you clarify what you need help with?"
            suggestions = ["Score leads", "Generate email", "Pipeline insights", "Customer segments"]

        return {"message": response, "suggestions": suggestions}

    async def _chat_ai(self, message: str, history: List[Dict], context: Optional[Dict] = None) -> Dict[str, Any]:
        system = """You are AcquireAI, an expert AI customer acquisition assistant. 
Help sales teams score leads, write emails, create pitches, and analyse pipelines.
Be concise, action-oriented, and use emojis sparingly for emphasis.
Always suggest 3-4 follow-up actions."""
        messages = [{"role": "system", "content": system}]
        messages.extend(history[-10:])
        messages.append({"role": "user", "content": message})
        try:
            response = await self.client.chat.completions.create(
                model="gpt-4",
                messages=messages,
                max_tokens=600,
            )
            return {"message": response.choices[0].message.content, "suggestions": []}
        except Exception:
            return self._chat_mock(message, context)

    # ─── Email Generation ─────────────────────────────────────────────────────

    async def generate_email(self, purpose: str, lead_name: str, company: str,
                              product: str, tone: str) -> Dict[str, str]:
        templates = {
            "intro": {
                "subject": f"Quick question for {lead_name} at {company}",
                "body": f"""Hi {lead_name},

I came across {company} and was impressed by your work in the industry.

Companies similar to yours are using {product} to increase customer acquisition by 40% while cutting costs by 30%. I'd love to show you how.

Would you be open to a 15-minute call this week to explore if there's a fit?

Looking forward to connecting,
[Your Name]""",
                "cta": "Book a 15-min call",
            },
            "follow_up": {
                "subject": f"Following up – {product} for {company}",
                "body": f"""Hi {lead_name},

I wanted to follow up on my previous message about {product}.

I know your inbox is busy, so I'll be brief: we recently helped a company in your space achieve:
• 3× more qualified leads per month
• 45% reduction in sales cycle length
• 28% increase in close rates

Would a quick demo make sense this week?""",
                "cta": "Schedule a demo",
            },
            "cold_outreach": {
                "subject": f"Idea for {company}",
                "body": f"""Hi {lead_name},

I noticed {company} is scaling fast – congratulations.

Most fast-growing companies struggle with customer acquisition efficiency. That's exactly what {product} solves – we use autonomous AI agents to find, engage, and convert high-intent prospects automatically.

Worth a 20-minute conversation?""",
                "cta": "Let's chat",
            },
        }
        return templates.get(purpose, templates["intro"])

    # ─── Sales Pitch ──────────────────────────────────────────────────────────

    async def generate_pitch(self, product: str, industry: str, pain_points: List[str]) -> Dict[str, Any]:
        return {
            "hook": f"Did you know 73% of {industry} companies lose 30% of leads due to slow follow-up?",
            "problem": f"Traditional customer acquisition in {industry} is manual, expensive, and inconsistent. Your sales team spends 60% of their time on non-selling activities.",
            "solution": f"{product} deploys autonomous AI agents that work 24/7 to identify high-intent prospects, score them, and engage them with personalised messaging – automatically.",
            "value_props": [
                "40% faster lead qualification",
                "3× more personalised outreach at scale",
                "Seamless CRM integration in under 1 hour",
                "Real-time buying intent signals",
                "Zero manual data entry",
            ],
            "proof_points": [
                "SBI increased lead conversion by 52% in 90 days",
                "Enterprise clients see ROI within 30 days",
                "4.9/5 average rating from 200+ customers",
            ],
            "cta": "Start your 14-day free trial today – no credit card required",
            "objection_handlers": {
                "Too expensive": "Our customers average $8 saved for every $1 spent. What's your current cost-per-lead?",
                "We already have a CRM": "AcquireAI integrates with HubSpot, Salesforce, and Zoho in under an hour – it enhances what you have.",
                "Not the right time": "Every month you wait, competitors are gaining ground. Our onboarding takes just 2 hours.",
                "Need to think about it": "Absolutely. Can I send you a personalised ROI calculation based on your current team size?",
            },
        }

    # ─── Customer Insights ────────────────────────────────────────────────────

    async def get_insights(self, metrics: Dict) -> Dict[str, Any]:
        return {
            "total_leads": metrics.get("total", 0),
            "hot_leads": metrics.get("hot", 0),
            "leads_at_risk": metrics.get("at_risk", 0),
            "predicted_conversions": max(1, metrics.get("hot", 0) // 4),
            "revenue_forecast": metrics.get("hot", 0) * 4500.0,
            "top_opportunities": [
                {"company": "TechCorp Ltd", "score": 94, "value": "$45,000", "stage": "Proposal"},
                {"company": "Innovate Inc", "score": 89, "value": "$32,000", "stage": "Negotiation"},
                {"company": "Scale AI Co", "score": 85, "value": "$28,500", "stage": "Demo"},
            ],
            "action_items": [
                "Contact 8 hot leads that haven't been reached in 5+ days",
                "Send follow-up to 12 leads in proposal stage",
                "Re-engage 5 deals that have gone quiet",
                "Schedule demos for 6 leads who visited pricing page",
            ],
            "market_signals": [
                "Q4 budget cycle – enterprise buyers are actively approving spend",
                "3 competitors raised prices – opportunity to capture switching customers",
                "LinkedIn engagement from 15 target accounts spiked this week",
            ],
        }
