from django.urls import path
from .views import SalesReportsView

urlpatterns = [
    path('', SalesReportsView.as_view(), name='admin_sales_reports'),
]