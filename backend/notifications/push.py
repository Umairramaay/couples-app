import logging
import requests

logger = logging.getLogger(__name__)

EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send'


def send_push(user, title: str, body: str, data: dict = None) -> None:
    from .models import DevicePushToken, NotificationSettings
    if not NotificationSettings.get().push_notifications:
        return

    tokens = list(DevicePushToken.objects.filter(user=user).values_list('token', flat=True))
    if not tokens:
        return

    messages = [
        {
            'to':        token,
            'title':     title,
            'body':      body,
            'data':      data or {},
            'sound':     'default',
            'channelId': 'default',
        }
        for token in tokens
    ]

    try:
        resp = requests.post(
            EXPO_PUSH_URL,
            json=messages,
            headers={
                'Accept':          'application/json',
                'Accept-encoding': 'gzip, deflate',
            },
            timeout=10,
        )
        if not resp.ok:
            logger.warning('Expo push failed (%s): %s', resp.status_code, resp.text[:200])
    except Exception as exc:
        logger.warning('Expo push error: %s', exc)


def push_partner(couple, actor, title: str, body: str, data: dict = None) -> None:
    """Send a push notification to the partner (the other user in the couple)."""
    partner = couple.other_user(actor)
    if partner:
        send_push(partner, title, body, data)
