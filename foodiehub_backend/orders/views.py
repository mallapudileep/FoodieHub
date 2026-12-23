import uuid
from decimal import Decimal
from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from menu.models import Dish
from menu.views import ensure_database_ready
from .models import Order, OrderItem
from .serializers import OrderSerializer, OrderCreateSerializer
from .emails import send_order_confirmation_email

class OrderListCreateView(APIView):
    """
    GET: Returns order history for the authenticated customer.
    POST: Processes atomic checkout, validates cart items against menu prices,
          freezes unit prices, and creates order records. Triggers email for COD.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        ensure_database_ready()
        orders = Order.objects.filter(user=request.user).order_by('-created_at')
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        ensure_database_ready()
        serializer = OrderCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        cart = request.session.get('cart', {})
        if not cart or not isinstance(cart, dict):
            return Response({'error': 'Your cart is empty. Please add items to checkout.'}, status=status.HTTP_400_BAD_REQUEST)

        valid_dish_ids = [int(k) for k, v in cart.items() if str(k).isdigit() and int(v) > 0]
        if not valid_dish_ids:
            return Response({'error': 'Cart contains no valid items.'}, status=status.HTTP_400_BAD_REQUEST)

        dishes = Dish.objects.filter(id__in=valid_dish_ids)
        dish_map = {dish.id: dish for dish in dishes}

        if len(dish_map) != len(valid_dish_ids):
            return Response(
                {'error': 'One or more items in your cart are no longer available in the catalog.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        validated_data = serializer.validated_data

        with transaction.atomic():
            calculated_total = Decimal('0.00')
            items_to_create = []

            for dish_id_str, quantity in cart.items():
                qty = int(quantity)
                if qty <= 0:
                    continue

                dish = dish_map.get(int(dish_id_str))
                if not dish or not dish.is_available:
                    transaction.set_rollback(True)
                    dish_name = dish.name if dish else f"Item #{dish_id_str}"
                    return Response(
                        {'error': f"Dish '{dish_name}' is currently unavailable."},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                line_total = dish.price * qty
                calculated_total += line_total
                items_to_create.append((dish, qty, dish.price))

            if calculated_total <= Decimal('0.00'):
                transaction.set_rollback(True)
                return Response({'error': 'Order calculation resulted in an invalid total.'}, status=status.HTTP_400_BAD_REQUEST)

            payment_reference = None
            if validated_data['payment_method'] == 'ONLINE':
                payment_reference = f"PAYREF-{uuid.uuid4().hex[:16].upper()}"

            order = Order.objects.create(
                user=request.user,
                address=validated_data['address'].strip(),
                phone=validated_data['phone'].strip(),
                total=calculated_total,
                payment_method=validated_data['payment_method'],
                payment_status='PENDING',
                status='Placed',
                payment_reference=payment_reference
            )

            for dish, qty, unit_price in items_to_create:
                OrderItem.objects.create(
                    order=order,
                    dish=dish,
                    quantity=qty,
                    unit_price=unit_price
                )

            # Clear session cart upon successful atomic order creation
            request.session['cart'] = {}
            request.session.modified = True

        # Send confirmation email for Cash on Delivery orders
        if order.payment_method == 'COD':
            send_order_confirmation_email(order)

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

class OrderDetailView(APIView):
    """
    Returns full details for a single order belonging to the authenticated customer
    or an administrator.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        ensure_database_ready()
        try:
            if request.user.is_staff:
                order = Order.objects.get(pk=pk)
            else:
                order = Order.objects.get(pk=pk, user=request.user)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = OrderSerializer(order)
        return Response(serializer.data, status=status.HTTP_200_OK)