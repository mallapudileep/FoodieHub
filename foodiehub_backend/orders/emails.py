import logging
from decimal import Decimal
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings
from .models import Order

logger = logging.getLogger(__name__)

def send_order_confirmation_email(order: Order) -> bool:
    """
    Constructs and sends a multipart HTML and plain-text order confirmation email in INR (₹).
    """
    recipient_email = order.user.email
    if not recipient_email:
        logger.warning("Order #%s has no recipient email associated with user %s.", order.id, order.user.username)
        return False

    customer_name = order.user.first_name.strip() if order.user.first_name else order.user.username

    items_context = []
    for item in order.items.all():
        subtotal = item.unit_price * item.quantity
        items_context.append({
            'dish_name': item.dish.name,
            'quantity': item.quantity,
            'unit_price': f"{item.unit_price:.2f}",
            'subtotal': f"{subtotal:.2f}"
        })

    context = {
        'order': order,
        'customer_name': customer_name,
        'items': items_context,
    }

    subject = f"Order #{order.id} Confirmation - FoodieHub"
    from_email = settings.DEFAULT_FROM_EMAIL

    try:
        text_content = render_to_string('emails/order_confirmation.txt', context)
        html_content = render_to_string('emails/order_confirmation.html', context)

        msg = EmailMultiAlternatives(
            subject=subject,
            body=text_content,
            from_email=from_email,
            to=[recipient_email]
        )
        msg.attach_alternative(html_content, "text/html")
        msg.send(fail_silently=False)

        logger.info("Order confirmation email successfully sent for Order #%s to %s.", order.id, recipient_email)
        return True
    except Exception as exc:
        logger.error("Failed to send order confirmation email for Order #%s: %s", order.id, str(exc))
        return False