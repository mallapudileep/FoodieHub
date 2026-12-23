from django.urls import path
from .views import MockGatewayProcessView, VerifyPaymentView

urlpatterns = [
    path('mock-gateway/', MockGatewayProcessView.as_view(), name='mock_gateway_process'),
    path('verify/', VerifyPaymentView.as_view(), name='verify_payment'),
]