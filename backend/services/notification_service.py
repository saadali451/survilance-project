import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from twilio.rest import Client
import asyncio
from dotenv import load_dotenv

load_dotenv()

# SMTP Configuration
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SMTP_EMAIL = os.getenv("SMTP_EMAIL", "your_email@gmail.com")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "your_app_password")

# Twilio Configuration
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "your_account_sid")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "your_auth_token")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER", "your_twilio_number")

# Target Notification Addresses (Default Fallbacks)
DEFAULT_TARGET_EMAIL = os.getenv("TARGET_EMAIL", "owner@example.com")
DEFAULT_TARGET_PHONE = os.getenv("TARGET_PHONE", "+1234567890")

def send_email_alert(alert_type: str, confidence: float, details: str, target_email: str):
    if not SMTP_EMAIL or not SMTP_PASSWORD:
        print("SMTP Credentials not set")
        return
    
    if not target_email:
        target_email = DEFAULT_TARGET_EMAIL

    subject = f"URGENT: {alert_type.capitalize()} Detected on CCTV!"
    body = f"""
    Smart CCTV Alert System

    Activity Detected: {alert_type.capitalize()}
    Confidence: {confidence:.2f}%
    Details: {details}

    Please review the dashboard for more details.
    """
    
    msg = MIMEMultipart()
    msg['From'] = SMTP_EMAIL
    msg['To'] = target_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))

    try:
        server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
        server.starttls()
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.send_message(msg)
        server.quit()
        print(f"Email alert sent for {alert_type}.")
    except Exception as e:
        print(f"Failed to send email alert: {e}")

def send_sms_alert(alert_type: str, details: str, target_phone: str):
    if not TWILIO_ACCOUNT_SID or not TWILIO_AUTH_TOKEN:
        print("Twilio Credentials not set")
        return
        
    if not target_phone:
        target_phone = DEFAULT_TARGET_PHONE

    try:
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        message_body = f"URGENT CCTV ALERT: {alert_type.capitalize()} detected! {details}"
        message = client.messages.create(
            body=message_body,
            from_=TWILIO_PHONE_NUMBER,
            to=target_phone
        )
        print(f"SMS alert sent for {alert_type}, SID: {message.sid}")
    except Exception as e:
        print(f"Failed to send SMS alert: {e}")

async def trigger_alerts(alert_type: str, confidence: float, target_email: str = None, target_phone: str = None):
    # Running blocking I/O operations in an executor or thread is better,
    # but for simplicity, calling them via asyncio.to_thread
    details = "Possible threat detected by the Smart CCTV System."
    await asyncio.gather(
        asyncio.to_thread(send_email_alert, alert_type, confidence, details, target_email),
        asyncio.to_thread(send_sms_alert, alert_type, details, target_phone)
    )
