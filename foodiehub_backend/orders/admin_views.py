from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from .models import Order
from .serializers import OrderSerializer

class IsStaffUser(permissions.BasePermission):
    """
    Ensures access is strictly restricted to authenticated staff/admin accounts.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)

class AdminOrderListView(APIView):
    """
    Returns all customer orders across the platform for kitchen & logistics management.
    """
    permission_classes = [IsStaffUser]

    def get(self, request):
        orders = Order.objects.all().select_related('user').prefetch_related('items__dish').order_by('-created_at')
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class AdminOrderStatusUpdateView(APIView):
    """
    Enforces the finite order state machine:
    Placed -> Preparing -> Out for Delivery -> Delivered
    At any stage before delivery, an order may transition to Cancelled.
    Delivered and Cancelled are terminal states. Invalid jumps are strictly rejected.
    """
    permission_classes = [IsStaffUser]

    ALLOWED_TRANSITIONS = {
        'Placed': ['Preparing', 'Cancelled'],
        'Preparing': ['Out for Delivery', 'Cancelled'],
        'Out for Delivery': ['Delivered', 'Cancelled'],
        'Delivered': [],
        'Cancelled': [],
    }

    def patch(self, request, pk):
        try:
            order = Order.objects.get(pk=pk)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('status')
        if not new_status:
            return Response({'error': 'The "status" field is required.'}, status=status.HTTP_400_BAD_REQUEST)

        valid_next_states = self.ALLOWED_TRANSITIONS.get(order.status, [])

        if new_status not in valid_next_states:
            return Response({
                'error': (
                    f"Invalid status transition from '{order.status}' to '{new_status}'. "
                    f"Allowed transitions from '{order.status}' are: {valid_next_states or 'None (Terminal state)'}"
                )
            }, status=status.HTTP_400_BAD_REQUEST)

        order.status = new_status
        order.save(update_fields=['status', 'updated_at'])
        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)