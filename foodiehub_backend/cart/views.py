from decimal import Decimal
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from menu.models import Dish
from .serializers import CartItemAddSerializer, CartItemUpdateSerializer

class CartView(APIView):
    """
    Session-based cart management:
    Stores solely dish IDs and quantities in request.session['cart'].
    All calculations are derived server-side from live menu records in Indian Rupees (₹).
    """
    permission_classes = [permissions.AllowAny]

    def _get_raw_cart(self, session):
        if 'cart' not in session or not isinstance(session['cart'], dict):
            session['cart'] = {}
        return session['cart']

    def get(self, request):
        cart_dict = self._get_raw_cart(request.session)
        valid_dish_ids = [int(key) for key, qty in cart_dict.items() if str(key).isdigit() and int(qty) > 0]

        dishes = Dish.objects.filter(id__in=valid_dish_ids).select_related('category')
        dish_map = {dish.id: dish for dish in dishes}

        items = []
        subtotal = Decimal('0.00')
        total_quantity = 0

        for key, quantity in list(cart_dict.items()):
            try:
                dish_id = int(key)
                qty = int(quantity)
            except (ValueError, TypeError):
                continue

            if qty <= 0:
                continue

            dish = dish_map.get(dish_id)
            if not dish:
                del request.session['cart'][key]
                request.session.modified = True
                continue

            line_total = dish.price * qty
            subtotal += line_total
            total_quantity += qty

            image_url = None
            if dish.image:
                image_url = request.build_absolute_uri(dish.image.url)
            elif dish.image_url:
                image_url = dish.image_url

            items.append({
                'dish_id': dish.id,
                'name': dish.name,
                'category_name': dish.category.name,
                'price': f"{dish.price:.2f}",
                'quantity': qty,
                'line_total': f"{line_total:.2f}",
                'is_available': dish.is_available,
                'image': image_url
            })

        return Response({
            'items': items,
            'subtotal': f"{subtotal:.2f}",
            'item_count': total_quantity
        }, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = CartItemAddSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        dish_id = serializer.validated_data['dish_id']
        quantity = serializer.validated_data['quantity']

        try:
            dish = Dish.objects.get(id=dish_id, is_available=True)
        except Dish.DoesNotExist:
            return Response(
                {'error': 'The requested dish does not exist or is currently unavailable.'},
                status=status.HTTP_404_NOT_FOUND
            )

        cart_dict = self._get_raw_cart(request.session)
        str_id = str(dish.id)
        current_quantity = int(cart_dict.get(str_id, 0))
        cart_dict[str_id] = current_quantity + quantity

        request.session['cart'] = cart_dict
        request.session.modified = True

        return self.get(request)

    def patch(self, request):
        serializer = CartItemUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        dish_id = serializer.validated_data['dish_id']
        quantity = serializer.validated_data['quantity']

        cart_dict = self._get_raw_cart(request.session)
        str_id = str(dish_id)

        if str_id not in cart_dict:
            return Response({'error': 'Item not found in cart.'}, status=status.HTTP_404_NOT_FOUND)

        if quantity > 0:
            cart_dict[str_id] = quantity
        else:
            del cart_dict[str_id]

        request.session['cart'] = cart_dict
        request.session.modified = True

        return self.get(request)

    def delete(self, request):
        dish_id = request.query_params.get('dish_id')
        cart_dict = self._get_raw_cart(request.session)

        if dish_id:
            str_id = str(dish_id)
            if str_id in cart_dict:
                del cart_dict[str_id]
                request.session['cart'] = cart_dict
                request.session.modified = True
        else:
            request.session['cart'] = {}
            request.session.modified = True

        return self.get(request)