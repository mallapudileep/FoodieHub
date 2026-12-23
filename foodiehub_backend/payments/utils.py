import hmac
import hashlib
from decimal import Decimal
from django.conf import settings

def generate_payment_signature(reference: str, gateway_payment_id: str, status: str, amount: Decimal) -> str:
    """
    Constructs an HMAC-SHA256 cryptographic digest over the payment transaction details.
    Payload format: {reference}|{gateway_payment_id}|{status}|{amount:.2f}
    """
    secret = settings.MOCK_PAYMENT_SECRET
    formatted_amount = f"{Decimal(amount):.2f}"
    payload = f"{reference}|{gateway_payment_id}|{status}|{formatted_amount}"
    
    signature = hmac.new(
        secret.encode('utf-8'),
        payload.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()
    
    return signature

def verify_payment_signature(reference: str, gateway_payment_id: str, status: str, amount: Decimal, signature: str) -> bool:
    """
    Performs constant-time comparison of incoming signature against server-computed HMAC-SHA256.
    """
    expected_signature = generate_payment_signature(
        reference=reference,
        gateway_payment_id=gateway_payment_id,
        status=status,
        amount=amount
    )
    return hmac.compare_digest(expected_signature, signature)