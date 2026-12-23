from decimal import Decimal
from django.db.models import Q
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from rest_framework.pagination import PageNumberPagination
from .models import Category, Dish
from .serializers import CategorySerializer, DishSerializer

class MenuPagination(PageNumberPagination):
    page_size = 8
    page_size_query_param = 'page_size'
    max_page_size = 40

class CategoryListView(APIView):
    """
    Returns all menu categories ordered alphabetically.
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        categories = Category.objects.all().order_by('name')
        serializer = CategorySerializer(categories, many=True)
        return Response(serializer.data)

class DishListView(APIView):
    """
    Returns available dishes with search, category slug, price range filters, and pagination.
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        queryset = Dish.objects.filter(is_available=True).select_related('category')

        # Filter: Category slug
        category_slug = request.query_params.get('category', '').strip()
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)

        # Filter: Search query (case-insensitive name or description match)
        search_query = request.query_params.get('search', '').strip()
        if search_query:
            queryset = queryset.filter(
                Q(name__icontains=search_query) | Q(description__icontains=search_query)
            )

        # Filter: Minimum price
        min_price = request.query_params.get('min_price', '').strip()
        if min_price:
            try:
                min_decimal = Decimal(min_price)
                if min_decimal >= 0:
                    queryset = queryset.filter(price__gte=min_decimal)
            except Exception:
                pass

        # Filter: Maximum price
        max_price = request.query_params.get('max_price', '').strip()
        if max_price:
            try:
                max_decimal = Decimal(max_price)
                if max_decimal >= 0:
                    queryset = queryset.filter(price__lte=max_decimal)
            except Exception:
                pass

        paginator = MenuPagination()
        paginated_dishes = paginator.paginate_queryset(queryset, request)
        serializer = DishSerializer(paginated_dishes, many=True, context={'request': request})
        return paginator.get_paginated_response(serializer.data)