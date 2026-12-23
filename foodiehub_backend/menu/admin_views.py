from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from .models import Dish
from .serializers import DishSerializer

class IsStaffUser(permissions.BasePermission):
    """
    Ensures access is strictly restricted to authenticated staff/admin accounts.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)

class AdminDishListCreateView(APIView):
    """
    GET: Returns all dishes (both available and disabled) for administration.
    POST: Creates a new dish with file upload support.
    """
    permission_classes = [IsStaffUser]

    def get(self, request):
        dishes = Dish.objects.all().select_related('category').order_by('-created_at')
        serializer = DishSerializer(dishes, many=True, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = DishSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AdminDishDetailView(APIView):
    """
    GET: Retrieves a single dish.
    PATCH: Updates fields (price, category, availability, image, description).
    DELETE: Removes a dish from the menu catalog.
    """
    permission_classes = [IsStaffUser]

    def get_object(self, pk):
        try:
            return Dish.objects.get(pk=pk)
        except Dish.DoesNotExist:
            return None

    def get(self, request, pk):
        dish = self.get_object(pk)
        if not dish:
            return Response({'error': 'Dish not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = DishSerializer(dish, context={'request': request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request, pk):
        dish = self.get_object(pk)
        if not dish:
            return Response({'error': 'Dish not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = DishSerializer(dish, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        dish = self.get_object(pk)
        if not dish:
            return Response({'error': 'Dish not found.'}, status=status.HTTP_404_NOT_FOUND)
        dish.delete()
        return Response({'message': f"Dish '{dish.name}' has been deleted successfully."}, status=status.HTTP_200_OK)