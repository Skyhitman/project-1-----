# app/services/twilio_service.py

import os
from twilio.rest import Client


def send_sms_alert(message: str):
    """
    Send SMS / WhatsApp message using Twilio.
    Environment variables must already be loaded
    (via .env in main.py or via system env).
    """

    # ✅ Read env variables INSIDE the function
    TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
    TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
    TWILIO_FROM_NUMBER = os.getenv("TWILIO_FROM_NUMBER")
    ALERT_PHONE = os.getenv("ALERT_PHONE")

    # ✅ Debug (temporary – remove later)
    print("📩 Twilio check:")
    print("SID:", TWILIO_ACCOUNT_SID)
    print("FROM:", TWILIO_FROM_NUMBER)
    print("TO:", ALERT_PHONE)

    if not all([TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER, ALERT_PHONE]):
        print("⚠️ Twilio credentials missing")
        return

    try:
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)

        msg = client.messages.create(
            body=message,
            from_=TWILIO_FROM_NUMBER,
            to=ALERT_PHONE
        )

        print(f"✅ Message sent via Twilio. SID: {msg.sid}")

    except Exception as e:
        print("❌ Error sending message:", e)
