import os
import requests

TELEGRAM_TOKEN = os.getenv('TELEGRAM_TOKEN')
_BASE_URL = f'https://api.telegram.org/bot{TELEGRAM_TOKEN}'


def send_message(chat_id, text):
    if not chat_id or not TELEGRAM_TOKEN:
        return
    try:
        requests.post(
            f'{_BASE_URL}/sendMessage',
            json={'chat_id': chat_id, 'text': text, 'parse_mode': 'HTML'},
            timeout=5,
        )
    except Exception:
        pass


def notify_partner(couple, actor, message):
    """Send a Telegram message to the partner of `actor` in the given couple."""
    partner = couple.other_user(actor)
    if partner and partner.telegram_chat_id:
        send_message(partner.telegram_chat_id, message)
