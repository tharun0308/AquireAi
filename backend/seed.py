"""
Run once to seed the database with demo data.
Usage: python seed.py
"""
import asyncio
import random
from datetime import datetime, timedelta
from app.core.database import AsyncSessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.models.lead import Lead, LeadStatus, LeadPriority, LeadSource
from app.models.conversation import Notification, NotificationType
from app.models import *  # noqa

FIRST_NAMES = ["Rahul","Priya","Arjun","Sneha","Vikram","Ananya","Rohan","Kavya","Suresh","Deepa",
               "Amit","Pooja","Kiran","Meera","Sanjay","Nisha","Rajesh","Sunita","Vivek","Divya"]
LAST_NAMES  = ["Sharma","Menon","Kapoor","Iyer","Nair","Gupta","Reddy","Pillai","Kumar","Joshi",
               "Verma","Singh","Patel","Shah","Mehta","Rao","Choudhary","Mishra","Tiwari","Pandey"]
COMPANIES   = ["TechCorp Ltd","FinServ India","StartupIO","CloudSystems","DataDriven Co",
               "InnovateTech","ScaleUp.io","GrowthLabs","NextGen Systems","PrimeTech Solutions",
               "BlueChip Analytics","VentureForge","DigitalEdge","SmartBiz India","AlphaWave"]
INDUSTRIES  = ["FinTech","E-Commerce","SaaS","Healthcare","EdTech","Real Estate","Telecom","Insurance","Banking","Retail"]
TITLES      = ["CEO","CTO","VP Sales","Head of Growth","Director of Marketing","Founder","Product Manager",
               "Sales Manager","Business Development","Chief Revenue Officer"]
SIZES       = ["1-10","11-50","51-200","201-500","501+"]

rng = random.Random(42)

async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        # ── Demo Users ─────────────────────────────────────────────────────
        for email, name, role, company in [
            ("admin@acquireai.io",   "Admin User",    UserRole.admin,   "AcquireAI"),
            ("demo@acquireai.io",    "Demo User",     UserRole.manager, "Demo Corp"),
            ("sales@acquireai.io",   "Sales Rep",     UserRole.sales,   "Demo Corp"),
        ]:
            from sqlalchemy import select
            result = await db.execute(select(User).where(User.email == email))
            if not result.scalar_one_or_none():
                db.add(User(
                    email=email, full_name=name, role=role, company=company,
                    hashed_password=get_password_hash("demo1234"),
                    is_active=True, is_verified=True,
                    last_login=datetime.utcnow(),
                ))
        await db.commit()
        print("✅ Users seeded (password: demo1234)")

        # ── Sample Leads ───────────────────────────────────────────────────
        for i in range(80):
            score = rng.uniform(20, 98)
            created = datetime.utcnow() - timedelta(days=rng.randint(0, 90))
            lead = Lead(
                first_name=rng.choice(FIRST_NAMES),
                last_name=rng.choice(LAST_NAMES),
                email=f"lead{i}_{rng.randint(1000,9999)}@{rng.choice(['gmail','outlook','company','corp'])}.com",
                phone=f"+91 {rng.randint(70000,99999)} {rng.randint(10000,99999)}",
                company=rng.choice(COMPANIES),
                job_title=rng.choice(TITLES),
                industry=rng.choice(INDUSTRIES),
                company_size=rng.choice(SIZES),
                location=rng.choice(["Mumbai","Delhi","Bangalore","Hyderabad","Chennai","Pune","Kolkata"]),
                budget=rng.choice([5000, 10000, 25000, 50000, 100000, None]),
                annual_revenue=rng.choice([500000, 1000000, 5000000, 10000000, None]),
                status=rng.choice(list(LeadStatus)),
                priority=rng.choice(list(LeadPriority)),
                source=rng.choice(list(LeadSource)),
                ai_score=round(score, 1),
                intent_score=round(score * rng.uniform(0.8, 1.1), 1),
                conversion_probability=round(min(0.95, score / 100 * rng.uniform(0.8, 1.2)), 2),
                customer_segment=rng.choice(["Hot Prospect","Warm Lead","Cold Prospect","Strategic Account","SMB Target","Enterprise Target"]),
                ai_summary=f"AI-scored lead with {round(score,0)}/100 confidence. {'Immediate outreach recommended.' if score > 75 else 'Nurture with targeted content.'}",
                tags=rng.sample(["enterprise","decision-maker","budget-confirmed","inbound","high-value"], k=rng.randint(0,3)),
                created_at=created,
                updated_at=created,
                last_contacted=created + timedelta(days=rng.randint(0,5)) if rng.random() > 0.4 else None,
                next_follow_up=datetime.utcnow() + timedelta(days=rng.randint(1,14)) if rng.random() > 0.5 else None,
            )
            db.add(lead)
        await db.commit()
        print("✅ 80 sample leads seeded")

        # ── Notifications ──────────────────────────────────────────────────
        from sqlalchemy import select
        result = await db.execute(select(User).where(User.email == "demo@acquireai.io"))
        demo_user = result.scalar_one_or_none()
        if demo_user:
            for title, body, ntype in [
                ("Hot lead detected! 🔥", "Vikram Nair (TechCorp) scored 94/100. Recommend immediate outreach.", NotificationType.lead_scored),
                ("Follow-up reminder",    "5 leads haven't been contacted in 7+ days.", NotificationType.follow_up),
                ("Deal Won! 🎉",           "Priya Menon converted. Revenue: ₹3,20,000.", NotificationType.lead_converted),
                ("HubSpot sync complete", "34 new leads imported from HubSpot.", NotificationType.crm_sync),
                ("AI Insight",            "Q4 budget season: 12 enterprise accounts showing buying signals this week.", NotificationType.ai_insight),
            ]:
                db.add(Notification(user_id=demo_user.id, title=title, body=body, type=ntype))
            await db.commit()
            print("✅ Notifications seeded")

    print("\n🚀 Seed complete!")
    print("   Admin login:  admin@acquireai.io / demo1234")
    print("   Demo login:   demo@acquireai.io  / demo1234")
    print("   Sales login:  sales@acquireai.io / demo1234")

if __name__ == "__main__":
    asyncio.run(seed())
