from rest_framework import serializers

class CartItemAddSerializer(serializers.Serializer):
    """
    Validates dish ID and addition quantity.
    """
    dish_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, default=1)

class CartItemUpdateSerializer(serializers.Serializer):
    """
    Validates dish ID and updated quantity (quantity=0 triggers removal).
    """
    dish_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=0)