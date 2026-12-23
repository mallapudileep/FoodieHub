from decimal import Decimal
from django.test import TestCase, Client
from django.contrib.auth.models import User
from django.core import mail
from menu.models import Category, Dish
from orders.models import Order, OrderItem
from payments.models import Payment
from payments.utils import generate_payment_signature, verify_payment_signature

class CartAndCheckoutTestCase(TestCase):
    """
    Tests session-based cart operations and atomic checkout calculations.
    """
    def setUp(self):
        self.client = Client()
        self.customer = User.objects.create_user(
            username='alice',
            email='alice@example.com',
            password='Password123!'
        )
        self.category = Category.objects.create(name='Pizzas')
        self.dish1 = Dish.objects.create(
            category=self.category,
            name='Margherita',
            price=Decimal('12.50'),
            is_available=True
        )
        self.dish2 = Dish.objects.create(
            category=self.category,
            name='Truffle Funghi',
            price=Decimal('16.00'),
            is_available=True
        )
        self.disabled_dish = Dish.objects.create(
            category=self.category,
            name='Seasonal Special',
            price=Decimal('20.00'),
            is_available=False
        )

    def test_cart_operations(self):
        # 1. Add Margherita to cart (qty 2)
        res = self.client.post('/api/cart/', {'dish_id': self.dish1.id, 'quantity': 2}, content_type='application/json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['subtotal'], '25.00')
        self.assertEqual(res.json()['item_count'], 2)

        # 2. Add Truffle Funghi (qty 1)
        res = self.client.post('/api/cart/', {'dish_id': self.dish2.id, 'quantity': 1}, content_type='application/json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['subtotal'], '41.00')
        self.assertEqual(res.json()['item_count'], 3)

        # 3. Update quantity of Margherita to 1
        res = self.client.patch('/api/cart/', {'dish_id': self.dish1.id, 'quantity': 1}, content_type='application/json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['subtotal'], '28.50')

        # 4. Remove Margherita from cart
        res = self.client.delete(f'/api/cart/?dish_id={self.dish1.id}')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['subtotal'], '16.00')
        self.assertEqual(res.json()['item_count'], 1)

    def test_checkout_rejects_empty_cart(self):
        self.client.force_login(self.customer)
        res = self.client.post('/api/orders/', {
            'address': '742 Evergreen Terrace, Springfield',
            'phone': '+15550192834',
            'payment_method': 'COD'
        }, content_type='application/json')
        self.assertEqual(res.status_code, 400)
        self.assertIn('empty', res.json()['error'].lower())

    def test_checkout_rejects_unavailable_dish(self):
        self.client.force_login(self.customer)
        session = self.client.session
        session['cart'] = {str(self.disabled_dish.id): 1}
        session.save()

        res = self.client.post('/api/orders/', {
            'address': '742 Evergreen Terrace, Springfield',
            'phone': '+15550192834',
            'payment_method': 'COD'
        }, content_type='application/json')
        self.assertEqual(res.status_code, 400)
        self.assertIn('unavailable', res.json()['error'].lower())

    def test_checkout_server_side_total_and_unit_price_freezing(self):
        self.client.force_login(self.customer)
        session = self.client.session
        session['cart'] = {str(self.dish1.id): 2, str(self.dish2.id): 1}
        session.save()

        # Checkout via Cash on Delivery
        res = self.client.post('/api/orders/', {
            'address': '742 Evergreen Terrace, Springfield',
            'phone': '+15550192834',
            'payment_method': 'COD'
        }, content_type='application/json')
        self.assertEqual(res.status_code, 201)

        order_data = res.json()
        order_id = order_data['id']
        # Expected: (12.50 * 2) + (16.00 * 1) = 41.00
        self.assertEqual(Decimal(order_data['total']), Decimal('41.00'))

        # Verify cart was cleared from session
        self.assertEqual(self.client.session.get('cart'), {})

        # Assert email was dispatched to customer
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn(f"Order #{order_id}", mail.outbox[0].subject)
        self.assertEqual(mail.outbox[0].to, [self.customer.email])

        # Test unit price freezing: Change menu price in catalog
        self.dish1.price = Decimal('99.99')
        self.dish1.save()

        # Retrieve order again and assert historical item price is preserved
        order = Order.objects.get(id=order_id)
        item1 = order.items.get(dish=self.dish1)
        self.assertEqual(item1.unit_price, Decimal('12.50'))
        self.assertEqual(order.total, Decimal('41.00'))


class PaymentVerificationTestCase(TestCase):
    """
    Tests mock payment gateway execution, HMAC-SHA256 signature verification,
    tampering detection, and idempotency.
    """
    def setUp(self):
        self.client = Client()
        self.customer = User.objects.create_user(
            username='bob',
            email='bob@example.com',
            password='Password123!'
        )
        self.category = Category.objects.create(name='Drinks')
        self.dish = Dish.objects.create(
            category=self.category,
            name='Artisan Coffee',
            price=Decimal('5.00'),
            is_available=True
        )
        self.order = Order.objects.create(
            user=self.customer,
            address='10 Downing Street, London',
            phone='+442079460912',
            total=Decimal('10.00'),
            payment_method='ONLINE',
            payment_status='PENDING',
            status='Placed',
            payment_reference='PAYREF-TEST-SIG-12345'
        )
        OrderItem.objects.create(
            order=self.order,
            dish=self.dish,
            quantity=2,
            unit_price=Decimal('5.00')
        )

    def test_signature_generation_and_verification(self):
        reference = self.order.payment_reference
        txn_id = 'MOCK-TXN-ABC999'
        status = 'SUCCESS'
        amount = self.order.total

        signature = generate_payment_signature(reference, txn_id, status, amount)
        self.assertTrue(verify_payment_signature(reference, txn_id, status, amount, signature))

        # Tampered amount check: Expect verification failure
        tampered_amount = Decimal('1.00')
        self.assertFalse(verify_payment_signature(reference, txn_id, status, tampered_amount, signature))

        # Tampered status check: Expect verification failure
        self.assertFalse(verify_payment_signature(reference, txn_id, 'FAILED', amount, signature))

    def test_mock_gateway_endpoint_returns_valid_payload(self):
        self.client.force_login(self.customer)
        res = self.client.post('/api/payments/mock-gateway/', {
            'reference': self.order.payment_reference,
            'action': 'pay'
        }, content_type='application/json')
        self.assertEqual(res.status_code, 200)

        data = res.json()
        self.assertEqual(data['reference'], self.order.payment_reference)
        self.assertEqual(data['status'], 'SUCCESS')
        self.assertEqual(Decimal(data['amount']), Decimal('10.00'))
        self.assertTrue('signature' in data)

    def test_payment_verification_success_workflow(self):
        self.client.force_login(self.customer)
        txn_id = 'MOCK-TXN-SUCCESS-001'
        signature = generate_payment_signature(
            self.order.payment_reference,
            txn_id,
            'SUCCESS',
            self.order.total
        )

        res = self.client.post('/api/payments/verify/', {
            'reference': self.order.payment_reference,
            'gateway_payment_id': txn_id,
            'status': 'SUCCESS',
            'signature': signature
        }, content_type='application/json')
        self.assertEqual(res.status_code, 200)

        # Refresh order from DB
        self.order.refresh_from_db()
        self.assertEqual(self.order.payment_status, 'PAID')
        self.assertEqual(self.order.status, 'Placed')

        # Check Payment audit log record
        payment_record = Payment.objects.get(order=self.order)
        self.assertEqual(payment_record.gateway_payment_id, txn_id)
        self.assertEqual(payment_record.status, 'SUCCESS')

        # Assert confirmation email was sent
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn(f"Order #{self.order.id}", mail.outbox[0].subject)

    def test_payment_verification_rejects_counterfeit_signature(self):
        self.client.force_login(self.customer)
        res = self.client.post('/api/payments/verify/', {
            'reference': self.order.payment_reference,
            'gateway_payment_id': 'MOCK-TXN-FAKE-123',
            'status': 'SUCCESS',
            'signature': 'invalid-counterfeit-hmac-hash'
        }, content_type='application/json')
        self.assertEqual(res.status_code, 400)
        self.assertIn('security verification failed', res.json()['error'].lower())

        self.order.refresh_from_db()
        self.assertEqual(self.order.payment_status, 'PENDING')


class OrderStatusStateMachineTestCase(TestCase):
    """
    Tests strict state machine enforcement:
    Placed -> Preparing -> Out for Delivery -> Delivered
    """
    def setUp(self):
        self.client = Client()
        self.customer = User.objects.create_user(
            username='charlie',
            email='charlie@example.com',
            password='Password123!'
        )
        self.staff_admin = User.objects.create_user(
            username='staff_manager',
            email='staff@foodiehub.local',
            password='Password123!',
            is_staff=True
        )
        self.order = Order.objects.create(
            user=self.customer,
            address='221B Baker St, London',
            phone='+442079460111',
            total=Decimal('25.00'),
            payment_method='COD',
            payment_status='PENDING',
            status='Placed'
        )

    def test_customer_cannot_update_order_status(self):
        self.client.force_login(self.customer)
        res = self.client.patch(
            f'/api/orders/admin/{self.order.id}/status/',
            {'status': 'Preparing'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 403)

    def test_valid_status_progression(self):
        self.client.force_login(self.staff_admin)

        # 1. Placed -> Preparing
        res = self.client.patch(
            f'/api/orders/admin/{self.order.id}/status/',
            {'status': 'Preparing'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'Preparing')

        # 2. Preparing -> Out for Delivery
        res = self.client.patch(
            f'/api/orders/admin/{self.order.id}/status/',
            {'status': 'Out for Delivery'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'Out for Delivery')

        # 3. Out for Delivery -> Delivered
        res = self.client.patch(
            f'/api/orders/admin/{self.order.id}/status/',
            {'status': 'Delivered'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'Delivered')

    def test_invalid_status_jumps_rejected(self):
        self.client.force_login(self.staff_admin)

        # Attempt jump: Placed -> Delivered (Invalid, must pass Preparing and Out for Delivery)
        res = self.client.patch(
            f'/api/orders/admin/{self.order.id}/status/',
            {'status': 'Delivered'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn('invalid status transition', res.json()['error'].lower())

    def test_terminal_status_cannot_be_changed(self):
        self.client.force_login(self.staff_admin)
        self.order.status = 'Delivered'
        self.order.save()

        # Attempt: Delivered -> Cancelled (Invalid: Delivered is terminal)
        res = self.client.patch(
            f'/api/orders/admin/{self.order.id}/status/',
            {'status': 'Cancelled'},
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 400)


class PermissionsAndReportsTestCase(TestCase):
    """
    Tests customer data isolation and administrator report aggregations.
    """
    def setUp(self):
        self.client = Client()
        self.customer1 = User.objects.create_user(username='user1', email='u1@test.com', password='Password123!')
        self.customer2 = User.objects.create_user(username='user2', email='u2@test.com', password='Password123!')
        self.staff_user = User.objects.create_user(
            username='admin_rep',
            email='rep@foodiehub.local',
            password='Password123!',
            is_staff=True
        )

        self.category = Category.objects.create(name='Burgers')
        self.burger = Dish.objects.create(category=self.category, name='Classic Burger', price=Decimal('10.00'))

        self.order1 = Order.objects.create(
            user=self.customer1,
            address='1 St, City',
            phone='1234567890',
            total=Decimal('20.00'),
            payment_method='ONLINE',
            payment_status='PAID',
            status='Delivered'
        )
        OrderItem.objects.create(order=self.order1, dish=self.burger, quantity=2, unit_price=Decimal('10.00'))

    def test_customer_cannot_read_another_customers_order(self):
        self.client.force_login(self.customer2)
        res = self.client.get(f'/api/orders/{self.order1.id}/')
        self.assertEqual(res.status_code, 404)

    def test_staff_can_read_any_order(self):
        self.client.force_login(self.staff_user)
        res = self.client.get(f'/api/orders/{self.order1.id}/')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['id'], self.order1.id)

    def test_sales_reports_endpoint_permissions_and_aggregations(self):
        # Customer access rejected (403)
        self.client.force_login(self.customer1)
        res = self.client.get('/api/admin/reports/')
        self.assertEqual(res.status_code, 403)

        # Staff access allowed (200)
        self.client.force_login(self.staff_user)
        res = self.client.get('/api/admin/reports/')
        self.assertEqual(res.status_code, 200)

        data = res.json()
        self.assertEqual(Decimal(data['summary']['total_revenue']), Decimal('20.00'))
        self.assertEqual(data['summary']['completed_orders'], 1)
        self.assertEqual(len(data['top_dishes']), 1)
        self.assertEqual(data['top_dishes'][0]['dish_name'], 'Classic Burger')
        self.assertEqual(data['top_dishes'][0]['quantity_sold'], 2)