from decimal import Decimal
from datetime import timedelta
from django.utils import timezone
from django.db.models import Sum, F, ExpressionWrapper, DecimalField
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from orders.models import Order, OrderItem

class IsStaffUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)

class SalesReportsView(APIView):
    """
    Computes daily revenue (past 7 days), monthly revenue (past 12 months),
    order counts, and top-selling menu items.
    """
    permission_classes = [IsStaffUser]

    def get(self, request):
        now = timezone.now()

        # 1. Daily breakdown (Past 7 Days)
        daily_breakdown = []
        for i in range(7):
            target_date = (now - timedelta(days=i)).date()
            day_orders = Order.objects.filter(
                created_at__date=target_date,
                payment_status__in=['PAID', 'PENDING']
            ).exclude(status='Cancelled')

            day_revenue = day_orders.aggregate(total=Sum('total'))['total'] or Decimal('0.00')

            daily_breakdown.append({
                'date': target_date.strftime('%Y-%m-%d'),
                'revenue': f"{day_revenue:.2f}",
                'order_count': day_orders.count()
            })
        daily_breakdown.reverse()

        # 2. Monthly breakdown (Past 12 Months)
        monthly_breakdown = []
        for i in range(12):
            # Calculate start of month
            calc_year = now.year
            calc_month = now.month - i
            while calc_month <= 0:
                calc_month += 12
                calc_year -= 1

            month_orders = Order.objects.filter(
                created_at__year=calc_year,
                created_at__month=calc_month
            ).exclude(status='Cancelled')

            month_revenue = month_orders.aggregate(total=Sum('total'))['total'] or Decimal('0.00')

            month_label = f"{calc_year}-{calc_month:02d}"
            monthly_breakdown.append({
                'month': month_label,
                'revenue': f"{month_revenue:.2f}",
                'order_count': month_orders.count()
            })
        monthly_breakdown.reverse()

        # 3. Overall KPI summary
        total_orders_count = Order.objects.count()
        completed_orders_count = Order.objects.filter(status='Delivered').count()
        cleared_revenue = Order.objects.filter(
            payment_status='PAID'
        ).aggregate(total=Sum('total'))['total'] or Decimal('0.00')

        # 4. Top-selling dishes
        line_price_expr = ExpressionWrapper(
            F('quantity') * F('unit_price'),
            output_field=DecimalField(max_digits=10, decimal_places=2)
        )

        top_dishes_qs = OrderItem.objects.filter(
            order__status__in=['Placed', 'Preparing', 'Out for Delivery', 'Delivered']
        ).values('dish__name').annotate(
            total_sold=Sum('quantity'),
            total_revenue=Sum(line_price_expr)
        ).order_by('-total_sold')[:5]

        top_dishes = [
            {
                'dish_name': item['dish__name'],
                'quantity_sold': item['total_sold'],
                'total_revenue': f"{(item['total_revenue'] or Decimal('0.00')):.2f}"
            }
            for item in top_dishes_qs
        ]

        return Response({
            'summary': {
                'total_revenue': f"{cleared_revenue:.2f}",
                'total_orders': total_orders_count,
                'completed_orders': completed_orders_count,
            },
            'daily_revenue': daily_breakdown,
            'monthly_revenue': monthly_breakdown,
            'top_dishes': top_dishes,
        })