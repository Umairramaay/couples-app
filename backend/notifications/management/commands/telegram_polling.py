import time
import logging
import requests
from django.core.management.base import BaseCommand
from notifications.telegram import TELEGRAM_TOKEN, handle_update

logger = logging.getLogger(__name__)

_BASE_URL = f'https://api.telegram.org/bot{TELEGRAM_TOKEN}'


class Command(BaseCommand):
    help = 'Poll Telegram for updates (use when webhook HTTPS is unavailable)'

    def handle(self, *args, **options):
        if not TELEGRAM_TOKEN:
            self.stderr.write('TELEGRAM_TOKEN not set — polling disabled.')
            return

        self.stdout.write('Telegram polling started.')
        offset = None

        while True:
            try:
                params = {'timeout': 30, 'allowed_updates': ['message']}
                if offset is not None:
                    params['offset'] = offset

                response = requests.get(
                    f'{_BASE_URL}/getUpdates',
                    params=params,
                    timeout=35,
                )
                data = response.json()

                if data.get('ok'):
                    for update in data['result']:
                        try:
                            handle_update(update)
                        except Exception:
                            logger.exception('Error handling update %s', update.get('update_id'))
                        offset = update['update_id'] + 1

            except requests.exceptions.RequestException as e:
                logger.warning('Telegram polling request failed: %s', e)
                time.sleep(5)
            except Exception:
                logger.exception('Unexpected polling error')
                time.sleep(5)
