from django.urls import path
from .views import OrderListCreateView, OrderDetailView
from .admin_views import AdminOrderListView, AdminOrderStatusUpdateView

urlpatterns = [
    # Customer endpoints
    path('', OrderListCreateView.as_view(), name='orders_list_create'),
    path('<int:pk>/', OrderDetailView.as_view(), name='orders_detail'),

    # Admin endpoints
    path('admin/', AdminOrderListView.as_view(), name='admin_orders_list'),
    path('admin/<int:pk>/status/', AdminOrderStatusUpdateView.as_view(), name='admin_order_status_update'),
]