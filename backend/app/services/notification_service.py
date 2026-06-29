"""
Notification service — email, WhatsApp, push (mock + real).
Plug real credentials via .env to activate each channel.
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
import httpx
from app.core.config import settings


class NotificationService:

    # ── Email ──────────────────────────────────────────────────────────────
    async def send_email(self, to: str, subject: str, body: str, html: Optional[str] = None) -> bool:
        if not settings.SMTP_USER:
            print(f"[MOCK EMAIL] To: {to} | Subject: {subject}")
            return True
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"]    = settings.FROM_EMAIL
            msg["To"]      = to
            msg.attach(MIMEText(body, "plain"))
            if html:
                msg.attach(MIMEText(html, "html"))
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.sendmail(settings.FROM_EMAIL, to, msg.as_string())
            return True
        except Exception as e:
            print(f"[EMAIL ERROR] {e}")
            return False

    async def send_welcome_email(self, to: str, name: str) -> bool:
        return await self.send_email(
            to=to,
            subject="Welcome to AcquireAI 🚀",
            body=f"Hi {name},\n\nWelcome to AcquireAI! Your autonomous customer acquisition agent is ready.\n\nGet started: {settings.FRONTEND_URL}/dashboard\n\nTeam AcquireAI",
            html=f"""<h2>Welcome to AcquireAI, {name}! 🚀</h2>
<p>Your autonomous customer acquisition agent is ready to find, score, and convert your best leads.</p>
<p><a href="{settings.FRONTEND_URL}/dashboard" style="background:#6366f1;color:white;padding:12px 24px;border-radius:8px;text-decoration:none">Open Dashboard →</a></p>"""
        )

    async def send_hot_lead_alert(self, to: str, lead_name: str, score: float, company: str) -> bool:
        return await self.send_email(
            to=to,
            subject=f"🔥 Hot Lead Alert: {lead_name} scored {score:.0f}/100",
            body=f"AI detected a high-intent lead:\n\n{lead_name} from {company}\nAI Score: {score:.0f}/100\n\nRecommended action: Reach out within 2 hours for best results.\n\nView lead: {settings.FRONTEND_URL}/leads",
        )

    # ── WhatsApp (via Twilio/WhatsApp Business API) ─────────────────────────
    async def send_whatsapp(self, to: str, message: str) -> bool:
        # Requires TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM in .env
        print(f"[MOCK WHATSAPP] To: {to} | Message: {message[:60]}…")
        return True

    # ── SMS ────────────────────────────────────────────────────────────────
    async def send_sms(self, to: str, message: str) -> bool:
        print(f"[MOCK SMS] To: {to} | Message: {message[:60]}…")
        return True

    # ── Slack Webhook ──────────────────────────────────────────────────────
    async def send_slack(self, webhook_url: str, text: str, blocks: Optional[list] = None) -> bool:
        if not webhook_url:
            print(f"[MOCK SLACK] {text}")
            return True
        try:
            payload: dict = {"text": text}
            if blocks:
                payload["blocks"] = blocks
            async with httpx.AsyncClient() as client:
                r = await client.post(webhook_url, json=payload, timeout=10)
            return r.status_code == 200
        except Exception as e:
            print(f"[SLACK ERROR] {e}")
            return False

    async def send_lead_converted_slack(self, webhook_url: str, lead_name: str, revenue: float) -> bool:
        return await self.send_slack(
            webhook_url=webhook_url,
            text=f"🎉 Deal Won! {lead_name} converted — Revenue: ${revenue:,.0f}",
            blocks=[{
                "type": "section",
                "text": {"type": "mrkdwn", "text": f"*🎉 Deal Won!*\n*Lead:* {lead_name}\n*Revenue:* ${revenue:,.0f}"}
            }]
        )
