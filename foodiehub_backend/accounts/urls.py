from django.urls import path
from .views import CSRFTokenView, CurrentUserView, RegisterView, LoginView, LogoutView

urlpatterns = [
    path('csrf/', CSRFTokenView.as_view(), name='auth_csrf'),
    path('me/', CurrentUserView.as_view(), name='auth_me'),
    path('register/', RegisterView.as_view(), name='auth_register'),
    path('login/', LoginView.as_view(), name='auth_login'),
    path('logout/', LogoutView.as_view(), name='auth_logout'),
]