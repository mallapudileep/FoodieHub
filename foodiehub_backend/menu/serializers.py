from decimal import Decimal
from rest_framework import serializers
from .models import Category, Dish

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'slug']

class DishSerializer(serializers.ModelSerializer):
    category_name = serializers.ReadOnlyField(source='category.name')
    category_slug = serializers.ReadOnlyField(source='category.slug')
    image = serializers.SerializerMethodField()

    class Meta:
        model = Dish
        fields = [
            'id', 'category', 'category_name', 'category_slug',
            'name', 'description', 'price', 'image', 'image_url',
            'is_available', 'created_at', 'updated_at'
        ]

    def get_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return obj.image_url or None

    def validate_price(self, value):
        if value <= Decimal('0.00'):
            raise serializers.ValidationError("Dish price must be greater than zero.")
        return value

    def validate_image(self, value):
        if value:
            max_size_bytes = 5 * 1024 * 1024
            if value.size > max_size_bytes:
                raise serializers.ValidationError("Dish image file size must not exceed 5MB.")
            valid_extensions = {'jpg', 'jpeg', 'png', 'webp'}
            extension = value.name.split('.')[-1].lower()
            if extension not in valid_extensions:
                raise serializers.ValidationError(
                    f"Unsupported image format (.{extension}). Allowed formats: JPG, PNG, WEBP."
                )
        return value