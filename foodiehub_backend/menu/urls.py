from django.urls import path
from .views import CategoryListView, DishListView
from .admin_views import AdminDishListCreateView, AdminDishDetailView

urlpatterns = [
    # Customer-facing catalog
    path('categories/', CategoryListView.as_view(), name='category_list'),
    path('', DishListView.as_view(), name='dish_list'),

    # Admin dish management
    path('admin/', AdminDishListCreateView.as_view(), name='admin_dish_list_create'),
    path('admin/<int:pk>/', AdminDishDetailView.as_view(), name='admin_dish_detail'),
]