import threading
from django.core.management import call_command
from django.db import connection

_lock = threading.Lock()
_is_ready = False

class DatabaseInitMiddleware:
    """
    Ensures that database tables, admin user, and menu items
    are initialized on any fresh Vercel container.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        global _is_ready
        if not _is_ready:
            with _lock:
                if not _is_ready:
                    try:
                        table_names = connection.introspection.table_names()
                        if 'auth_user' not in table_names or 'menu_dish' not in table_names:
                            call_command('migrate', interactive=False)
                            call_command('seed_data')
                        else:
                            from django.contrib.auth.models import User
                            if not User.objects.filter(is_staff=True).exists():
                                call_command('seed_data')
                        _is_ready = True
                    except Exception:
                        try:
                            call_command('migrate', interactive=False)
                            call_command('seed_data')
                            _is_ready = True
                        except Exception:
                            pass
        return self.get_response(request)


class SessionUserRestorationMiddleware:
    """
    Restores newly registered or existing users on the local container
    immediately after SessionMiddleware decodes the cookie.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if hasattr(request, 'session') and 'user_data' in request.session:
            try:
                u_data = request.session['user_data']
                from django.contrib.auth.models import User
                if not User.objects.filter(id=u_data['id']).exists():
                    User.objects.create(
                        id=u_data['id'],
                        username=u_data['username'],
                        email=u_data.get('email', ''),
                        password=u_data.get('password', ''),
                        first_name=u_data.get('first_name', ''),
                        last_name=u_data.get('last_name', ''),
                        is_staff=u_data.get('is_staff', False),
                        is_active=True
                    )
            except Exception:
                pass
        return self.get_response(request)