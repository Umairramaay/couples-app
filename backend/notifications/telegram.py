import os
import requests
import logging

logger = logging.getLogger(__name__)

TELEGRAM_TOKEN = os.getenv('TELEGRAM_TOKEN')
_BASE_URL = f'https://api.telegram.org/bot{TELEGRAM_TOKEN}'


def send_message(chat_id, text, recipient=None):
    from notifications.models import TelegramNotification

    if not chat_id or not TELEGRAM_TOKEN:
        return

    error = ''
    success = False
    try:
        resp = requests.post(
            f'{_BASE_URL}/sendMessage',
            json={'chat_id': chat_id, 'text': text, 'parse_mode': 'HTML'},
            timeout=5,
        )
        success = resp.ok
        if not resp.ok:
            error = resp.text[:255]
    except Exception as e:
        error = str(e)[:255]

    TelegramNotification.objects.create(
        recipient=recipient,
        chat_id=str(chat_id),
        message=text,
        success=success,
        error=error,
    )


def notify_partner(couple, actor, message):
    partner = couple.other_user(actor)
    if partner and partner.telegram_chat_id:
        send_message(partner.telegram_chat_id, message, recipient=partner)


def handle_update(update):
    """Process a single Telegram update — shared by webhook and polling."""
    from django.contrib.auth import get_user_model
    User = get_user_model()

    message = update.get('message') or update.get('edited_message')
    if not message:
        return

    chat_id = message['chat']['id']
    text = message.get('text', '').strip()

    if text.startswith('/start'):
        send_message(
            chat_id,
            'Hi! To receive notifications, send:\n\n'
            '<code>/connect your_app_username</code>',
        )
    elif text.startswith('/connect '):
        username = text.split(' ', 1)[1].strip()
        try:
            user = User.objects.get(username=username)
            user.telegram_chat_id = str(chat_id)
            user.save(update_fields=['telegram_chat_id'])
            send_message(chat_id, f'✅ Linked! You will now receive notifications, {user.username}.')
        except User.DoesNotExist:
            send_message(chat_id, '❌ Username not found. Check your app username and try again.')
