import uuid
from decimal import Decimal
from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from orders.models import Order
from orders.emails import send_order_confirmation_email
from .models import Payment
from .utils import generate_payment_signature, verify_payment_signature
from .serializers import MockGatewayExecutionSerializer, PaymentVerificationSerializer

class MockGatewayProcessView(APIView):
    """
    Simulates external payment processing.
    Generates a transaction ID and an HMAC-SHA256 signature using the server secret and order total.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = MockGatewayExecutionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        reference = serializer.validated_data['reference']
        action = serializer.validated_data['action']

        try:
            order = Order.objects.get(payment_reference=reference, user=request.user)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found for given payment reference.'}, status=status.HTTP_404_NOT_FOUND)

        if order.payment_status == 'PAID':
            return Response({'error': 'This order has already been paid.'}, status=status.HTTP_400_BAD_REQUEST)

        # Generate unique transaction reference
        gateway_payment_id = f"MOCK-TXN-{uuid.uuid4().hex[:12].upper()}"

        action_status_map = {
            'pay': 'SUCCESS',
            'fail': 'FAILED',
            'cancel': 'CANCELLED'
        }
        computed_status = action_status_map[action]

        # Calculate HMAC-SHA256 signature using database order total
        signature = generate_payment_signature(
            reference=order.payment_reference,
            gateway_payment_id=gateway_payment_id,
            status=computed_status,
            amount=order.total
        )

        return Response({
            'reference': order.payment_reference,
            'gateway_payment_id': gateway_payment_id,
            'status': computed_status,
            'amount': f"{order.total:.2f}",
            'signature': signature
        }, status=status.HTTP_200_OK)

class VerifyPaymentView(APIView):
    """
    Verifies the HMAC-SHA256 cryptographic signature sent by the gateway response.
    Updates the database order inside an atomic transaction upon validation and triggers confirmation email.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = PaymentVerificationSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        reference = data['reference']
        gateway_payment_id = data['gateway_payment_id']
        incoming_status = data['status']
        signature = data['signature']

        try:
            order = Order.objects.get(payment_reference=reference, user=request.user)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found for payment reference.'}, status=status.HTTP_404_NOT_FOUND)

        # Idempotency check: Guard against duplicate calls
        if order.payment_status == 'PAID':
            return Response({
                'message': 'Order has already been verified and marked as PAID.',
                'order_id': order.id,
                'payment_status': order.payment_status
            }, status=status.HTTP_200_OK)

        # Verify cryptographic signature against actual database order total
        is_signature_valid = verify_payment_signature(
            reference=order.payment_reference,
            gateway_payment_id=gateway_payment_id,
            status=incoming_status,
            amount=order.total,
            signature=signature
        )

        if not is_signature_valid:
            return Response(
                {'error': 'Security verification failed: Signature mismatch or altered payment total.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            # Record payment audit log
            Payment.objects.create(
                order=order,
                gateway_payment_id=gateway_payment_id,
                signature=signature,
                status=incoming_status,
                amount=order.total
            )

            if incoming_status == 'SUCCESS':
                order.payment_status = 'PAID'
                order.status = 'Placed'
                order.save(update_fields=['payment_status', 'status', 'updated_at'])
            elif incoming_status == 'FAILED':
                order.payment_status = 'FAILED'
                order.save(update_fields=['payment_status', 'updated_at'])
            elif incoming_status == 'CANCELLED':
                order.payment_status = 'CANCELLED'
                order.save(update_fields=['payment_status', 'updated_at'])

        # Send confirmation email on successful payment verification
        if incoming_status == 'SUCCESS':
            send_order_confirmation_email(order)

        return Response({
            'message': f"Payment verification complete. Status: {incoming_status}.",
            'order_id': order.id,
            'payment_status': order.payment_status
        }, status=status.HTTP_200_OK)