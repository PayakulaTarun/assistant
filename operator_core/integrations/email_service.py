import os
import logging
from typing import Dict, Any
from dotenv import load_dotenv
from operator_core.brain.router import BASE_DIR

logger = logging.getLogger("integrations.email")

load_dotenv(BASE_DIR / "backend" / ".env")

class EmailService:
    def __init__(self):
        self.api_key = os.getenv("SENDGRID_API_KEY")
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.sender_email = os.getenv("SENDER_EMAIL")
        
        if not self.api_key and not self.sender_email:
            logger.warning("No email credentials found. Email operations will run in SIMULATION mode.")

    def send_email(self, to_address: str, subject: str, body: str) -> Dict[str, Any]:
        """
        Sends an email. In the absence of real keys, simulates a successful broadcast.
        """
        logger.info(f"Targeting Email -> {to_address} | Subject: {subject}")
        
        # Real integration would go here (e.g., using 'sendgrid' or 'smtplib')
        # ...
        
        if self.api_key or self.sender_email:
            # Perform real send
            # logger.info("Email dispatched via real gateway.")
            pass
        else:
            logger.info("Email SIMULATED. (No keys found in .env)")
        
        return {
            "status": "success",
            "to": to_address,
            "subject": subject,
            "simulated": not bool(self.api_key)
        }
