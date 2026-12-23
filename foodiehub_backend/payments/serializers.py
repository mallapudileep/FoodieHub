from rest_framework import serializers

class MockGatewayExecutionSerializer(serializers.Serializer):
    """
    Validates simulated payment action dispatched by test screen.
    """
    reference = serializers.CharField(max_length=64)
    action = serializers.ChoiceField(choices=['pay', 'fail', 'cancel'])

class PaymentVerificationSerializer(serializers.Serializer):
    """
    Validates cryptographic verification payload returned from payment session.
    """
    reference = serializers.CharField(max_length=64)
    gateway_payment_id = serializers.CharField(max_length=100)
    status = serializers.ChoiceField(choices=['SUCCESS', 'FAILED', 'CANCELLED'])
    signature = serializers.CharField(max_length=128)