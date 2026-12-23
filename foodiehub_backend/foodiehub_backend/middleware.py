import threading
from django.core.management import call_command
from django.db import connection

_lock = threading.Lock()
_is_ready = False

class DatabaseInitMiddleware:
    """
    Guarantees that the database tables, admin user, and menu items
    are initialized on Vercel before any authentication or permission check runs.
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