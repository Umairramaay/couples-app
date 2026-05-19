import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import get_user_model
from .telegram import send_message

User = get_user_model()


@csrf_exempt
def telegram_webhook(request):
    if request.method != 'POST':
        return JsonResponse({'ok': False}, status=405)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'ok': False}, status=400)

    message = data.get('message') or data.get('edited_message')
    if not message:
        return JsonResponse({'ok': True})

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

    return JsonResponse({'ok': True})
