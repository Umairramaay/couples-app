import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .telegram import handle_update


@csrf_exempt
def telegram_webhook(request):
    if request.method != 'POST':
        return JsonResponse({'ok': False}, status=405)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'ok': False}, status=400)

    handle_update(data)
    return JsonResponse({'ok': True})
