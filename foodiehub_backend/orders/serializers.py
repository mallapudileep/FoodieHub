from rest_framework import serializers
from .models import Order, OrderItem

class OrderItemSerializer(serializers.ModelSerializer):
    """
    Serializes individual order items with the frozen historical unit price.
    """
    dish_name = serializers.ReadOnlyField(source='dish.name')

    class Meta:
        model = OrderItem
        fields = ['id', 'dish', 'dish_name', 'quantity', 'unit_price']
        read_only_fields = ['id', 'dish_name', 'unit_price']

class OrderSerializer(serializers.ModelSerializer):
    """
    Serializes full order details including line items and customer information.
    """
    items = OrderItemSerializer(many=True, read_only=True)
    username = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = Order
        fields = [
            'id', 'user', 'username', 'address', 'phone', 'total',
            'payment_method', 'payment_status', 'status', 'payment_reference',
            'created_at', 'updated_at', 'items'
        ]
        read_only_fields = [
            'id', 'user', 'username', 'total', 'payment_status',
            'status', 'payment_reference', 'created_at', 'updated_at', 'items'
        ]

class OrderCreateSerializer(serializers.Serializer):
    """
    Validates checkout form input submitted by the browser.
    """
    address = serializers.CharField(
        min_length=10,
        max_length=500,
        error_messages={
            'min_length': 'Delivery address must be at least 10 characters long.',
            'blank': 'Delivery address cannot be empty.'
        }
    )
    phone = serializers.CharField(
        min_length=7,
        max_length=20,
        error_messages={
            'min_length': 'Please enter a valid contact phone number with at least 7 digits.',
            'blank': 'Contact phone number is required.'
        }
    )
    payment_method = serializers.ChoiceField(
        choices=['COD', 'ONLINE'],
        error_messages={
            'invalid_choice': 'Payment method must be either Cash on Delivery (COD) or Online Payment (ONLINE).'
        }
    )