from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from menu.models import Category, Dish
from orders.models import Order, OrderItem
from payments.models import Payment

class Command(BaseCommand):
    help = 'Clears old test orders and dishes, and seeds strictly the 7 categories and 36 items from the menu card.'

    def handle(self, *args, **kwargs):
        self.stdout.write("Purging old test orders and menu data...")

        # 1. Clean up old test orders and payments first to satisfy ProtectedError constraints
        Payment.objects.all().delete()
        OrderItem.objects.all().delete()
        Order.objects.all().delete()

        # 2. Hard Reset: Remove all old items and categories
        Dish.objects.all().delete()
        Category.objects.all().delete()

        # 3. Ensure Demo Accounts Exist
        admin_user, _ = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@foodiehub.local',
                'first_name': 'Restaurant',
                'last_name': 'Manager',
                'is_staff': True,
                'is_superuser': True,
            }
        )
        admin_user.set_password('Admin12345!')
        admin_user.save()

        customer_user, _ = User.objects.get_or_create(
            username='customer1',
            defaults={
                'email': 'customer1@foodiehub.local',
                'first_name': 'Rahul',
                'last_name': 'Sharma',
            }
        )
        customer_user.set_password('Customer12345!')
        customer_user.save()

        # 4. Exactly the 7 categories from the uploaded Menu Card
        categories_data = [
            'VEG SNACKS',
            'NON-VEG SNACKS',
            'MAIN COURSE (VEG)',
            'MAIN COURSE (NON-VEG)',
            'ACCOMPANIMENTS',
            'SWEETS',
            'DRINKS'
        ]

        category_objs = {}
        for cat_name in categories_data:
            cat = Category.objects.create(name=cat_name)
            category_objs[cat_name] = cat

        # 5. All 36 dishes from the menu card with exact matching food images
        dishes_data = [
            # ======================== 1. VEG SNACKS ========================
            {
                'category': category_objs['VEG SNACKS'],
                'name': 'Paneer Tikka',
                'description': 'Charcoal-grilled cottage cheese cubes marinated in seasoned yogurt with bell peppers and onions.',
                'price': Decimal('240.00'),
                'image_url': 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=700&auto=format&fit=crop&q=80',
            },
            
        
            {
                'category': category_objs['VEG SNACKS'],
                'name': 'Momos',
                'description': 'Shallow-fried velvety patties crafted from hung curd, crushed coriander, and ginger.',
                'price': Decimal('150.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTfTchu5UE66R9Gb9RoEiM-13iOyGBvaaZ3mbcyuTTzfw&s=10',
            },
            {
                'category': category_objs['VEG SNACKS'],
                'name': 'Honey Chilli Potato',
                'description': 'Crispy potato fingers tossed in sesame seeds, spring onions, and a spicy-sweet chili honey glaze.',
                'price': Decimal('180.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBXKTEfP-nafHG5l0RrwHFOJyvEIMoeNMBQ_zLGsQlkg&s=10',
            },
            {
                'category': category_objs['VEG SNACKS'],
                'name': 'Cheese Balls',
                'description': 'Golden crumb-coated crispy spheres stuffed with molten mozzarella and cheddar cheese.',
                'price': Decimal('190.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnH2n_HYS3VpVLy24bNTJfugsLUtGKB6Sf0z_oo7DJIA&s=10',
            },
            {
                'category': category_objs['VEG SNACKS'],
                'name': 'Crispy Corn',
                'description': 'Sweet American corn kernels fried crisp and seasoned with tangy chaat masala, lemon, and coriander.',
                'price': Decimal('170.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSnvVr5HxAUKOw1jYNGmDQ_r9CMq4s4M-ueql11gPk-Q&s=10',
            },

            # ======================== 2. NON-VEG SNACKS ========================
            {
                'category': category_objs['NON-VEG SNACKS'],
                'name': 'Chicken Tikka',
                'description': 'Boneless chicken cubes marinated in Kashmiri red chili, hung yogurt, and mustard oil, charred in the tandoor.',
                'price': Decimal('280.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQjb3oEKADq16bRqtxf8-dEi1lteT5Lyug8Ip3nq3xRgQ&s=10',
            },
            {
                'category': category_objs['NON-VEG SNACKS'],
                'name': 'Crispy Chicken',
                'description': 'Double-dredged chicken breast strips coated with spicy batter and fried until delightfully crunchy.',
                'price': Decimal('260.00'),
                'image_url': 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=700&auto=format&fit=crop&q=80',
            },
            {
                'category': category_objs['NON-VEG SNACKS'],
                'name': 'Chicken Kebab',
                'description': 'Hand-crafted seekh kebabs made from minced chicken, fresh mint, green chilies, and roasted ground spices.',
                'price': Decimal('270.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR71VrrhlKMwBD6SZ6ByYS21BHT3j4KoR5Y7hdyWzU49Q&s=10',
            },
            {
                'category': category_objs['NON-VEG SNACKS'],
                'name': 'Mutton Kebab',
                'description': 'Melt-in-mouth minced mutton seekh kebabs blended with royal potli masala and grilled on charcoal skewers.',
                'price': Decimal('300.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQlPbSihLLQvySyCQIznmmZvmQlCZrFkDls9PdYsVloSw&s=10',
            },
            {
                'category': category_objs['NON-VEG SNACKS'],
                'name': 'Fish Tikka',
                'description': 'Boneless fish fillets marinated in carom seeds (ajwain), lemon juice, and tandoori spices, char-grilled.',
                'price': Decimal('260.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYNZjLWOnoZhkw_rrSsUElfLZiHb6sRNm4hVrJUoQlrQ&s=10',
            },
            {
                'category': category_objs['NON-VEG SNACKS'],
                'name': 'Fish Fingers',
                'description': 'Crispy golden crumb-crusted fish batons served hot with tangy house tartar dip.',
                'price': Decimal('230.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKhFdtoPBKhicS1aZGVwlX1tmJGZSXViEelWiSEsHOww&s=10',
            },
            {
                'category': category_objs['NON-VEG SNACKS'],
                'name': 'Chicken Tangdi',
                'description': 'Plump chicken drumsticks marinated in spiced cream and roasted until juicy and tender.',
                'price': Decimal('290.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqOaeXasCdLvm8j2fDeYbO55h9AzonF0Ch6n5ioZ0x4Q&s=10',
            },

            # ======================== 3. MAIN COURSE (VEG) ========================
            {
                'category': category_objs['MAIN COURSE (VEG)'],
                'name': 'Paneer Curry',
                'description': 'Cottage cheese cooked with double the quantity of caramelized and crunchy diced onions in rich onion-tomato gravy.',
                'price': Decimal('260.00'),
                'image_url': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=700&auto=format&fit=crop&q=80',
            },
             {
                            'category': category_objs['MAIN COURSE (VEG)'],
                            'name': 'Kaju Curry',
                            'description': 'Soft cottage cheese and cashew nut dumplings simmered in a mildly sweet, rich creamy cashew sauce.',
                            'price': Decimal('250.00'),
                            'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZw4E0k3y8YtLEaC-nKKTalSvdz1szgt6LqP5CEO_e6Q&s=10',
                        },
            {
                            'category': category_objs['MAIN COURSE (VEG)'],
                            'name': 'Mushroom Curry',
                            'description': 'Whole button mushrooms stuffed with spiced cheese and fresh herbs, char-grilled in a clay tandoor.',
                            'price': Decimal('220.00'),
                            'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQH8-qlN-YgpfaiMzLRLu7eEGK6J--_j70g5FsZFs6vpQ&s=10',
                        },
            {
                            'category': category_objs['MAIN COURSE (VEG)'],
                            'name': 'Paneer Butter Masala',
                            'description': 'Tender soya chaap coated in rich cashew paste, malai cream, and green cardamom, grilled to golden perfection.',
                            'price': Decimal('230.00'),
                            'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTC7jn-WhkC61ouZLKHHyWM9DygTN6wUmTjShXQes7cBw&s=10',
                        },
            {
                'category': category_objs['MAIN COURSE (VEG)'],
                'name': 'Gobi Manchurian',
                'description': 'Black lentils simmered overnight with dairy butter, rich tomato purée, and dried fenugreek leaves.',
                'price': Decimal('220.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7Bqqlx-Uve2dyvno64RzZurN_M5o3pXMkuTu5WukTTQ&s=10',
            },
            {
                'category': category_objs['MAIN COURSE (VEG)'],
                'name': 'Gobi 65',
                'description': 'Seasonal cauliflower, French beans, carrots, and green peas tossed in North Indian kadai masala.',
                'price': Decimal('200.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUo-m-1u_UQ0Tl8kLEhNHOqciyMJz5_edMuc1UD-atGQ&s=10',
            },
           

            # ======================== 4. MAIN COURSE (NON-VEG) ========================
            {
                'category': category_objs['MAIN COURSE (NON-VEG)'],
                'name': 'Mutton Curry',
                'description': 'Authentic Kashmiri mutton curry slow-braised with fragrant fennel, ratanjot, and royal whole spices.',
                'price': Decimal('380.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ97IFEXTs_-q-OEsNn_Gx5KsjtoZFuKVHrO4trUkg41Q&s=10',
            },
            {
                'category': category_objs['MAIN COURSE (NON-VEG)'],
                'name': 'Butter Chicken',
                'description': 'Tandoori boneless chicken chunks bathed in a satin-smooth gravy of fresh tomatoes, butter, and rich cream.',
                'price': Decimal('320.00'),
                'image_url': 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=700&auto=format&fit=crop&q=80',
            },
            {
                'category': category_objs['MAIN COURSE (NON-VEG)'],
                'name': 'Fish Curry',
                'description': 'Tender fish fillets simmered in a spiced coastal curry infused with fresh coconut milk and tamarind.',
                'price': Decimal('340.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbY1i5JZyULNOkNSc2dVcAzFgHj0M3EE3h3rxDCzyM9A&s=10josh',
            },
            {
                'category': category_objs['MAIN COURSE (NON-VEG)'],
                'name': 'Kadai Chicken',
                'description': 'Tender chicken cooked in an iron wok with bell peppers, onions, crushed coriander seeds, and red chilies.',
                'price': Decimal('310.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhzuoYOisnzAAkRnlZgOtB6kg3SxpgUj27n6O4vCHnZw&s=10',
            },

            # ======================== 5. ACCOMPANIMENTS ========================
            {
                'category': category_objs['ACCOMPANIMENTS'],
                'name': 'Naan',
                'description': 'Traditional leavened flatbread freshly baked in a tandoor clay oven, brushed with butter.',
                'price': Decimal('50.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3DQkrzfl9gNKr2zaDj6TUq3T_TpxPECfyfJ3rbj64mQ&s=10',
            },
            {
                'category': category_objs['ACCOMPANIMENTS'],
                'name': 'Rice',
                'description': 'Fluffy, fragrant aged long-grain basmati rice cooked to perfection.',
                'price': Decimal('120.00'),
                'image_url': 'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=700&auto=format&fit=crop&q=80',
            },
            {
                'category': category_objs['ACCOMPANIMENTS'],
                'name': 'Salad',
                'description': 'Crisp slices of garden cucumber, carrots, tomatoes, and onions served with fresh lemon.',
                'price': Decimal('70.00'),
                'image_url': 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700&auto=format&fit=crop&q=80',
            },
            {
                'category': category_objs['ACCOMPANIMENTS'],
                'name': 'Papad',
                'description': 'Crispy cumin and black pepper lentil wafers roasted on an open charcoal flame.',
                'price': Decimal('30.00'),
                'image_url': 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=700&auto=format&fit=crop&q=80',
            },
            {
                'category': category_objs['ACCOMPANIMENTS'],
                'name': 'Fruit Raita',
                'description': 'Chilled whipped curd blended with fresh pomegranate seeds, apples, and roasted cumin.',
                'price': Decimal('110.00'),
                'image_url': 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=700&auto=format&fit=crop&q=80',
            },

            # ======================== 6. SWEETS ========================
            {
                'category': category_objs['SWEETS'],
                'name': 'Gajar Halwa',
                'description': 'Winter red carrots slow-cooked in pure desi ghee, evaporated milk (khoya), and roasted almonds.',
                'price': Decimal('130.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScoAYGkvrZBEec2LQROcppmuzlhMuzUcgvHPNJE1OpAQ&s=10',
            },
            {
                'category': category_objs['SWEETS'],
                'name': 'Gulab Jamun',
                'description': 'Soft golden milk-solid dumplings soaked warm in rose water and cardamom syrup.',
                'price': Decimal('80.00'),
                'image_url': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUrJ5KI1M5mYtEof4PK8Zi5vLS-_vYtsBlWXChoO7Bdw&s=10',
            },
            {
                'category': category_objs['SWEETS'],
                'name': 'Ice Cream',
                'description': 'Scoops of premium dessert ice cream (Vanilla, Chocolate, or Strawberry).',
                'price': Decimal('90.00'),
                'image_url': 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=700&auto=format&fit=crop&q=80',
            },

            # ======================== 7. DRINKS ========================
            {
                'category': category_objs['DRINKS'],
                'name': "Ballantine's (Whisky)",
                'description': 'Smooth blended Scotch whisky served neat or on the rocks.',
                'price': Decimal('150.00'),
                'image_url': 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcSLowMBi36HDNPR_xx8uej8zgQaImhRL8r2Hy_jtvvlAwM2W4_mhsB5GaKEJSzKBoadrg5fASjvv7AiaQc8GnhI3b9FxOEoVkzhvX542Ra1Yr58ndB--xZgvg',
            },
            {
                'category': category_objs['DRINKS'],
                'name': 'Vodka (4 Flavours)',
                'description': 'Triple-distilled chilled vodka served with choice of orange, cranberry, green apple, or classic mixer.',
                'price': Decimal('150.00'),
                'image_url': 'https://encrypted-tbn3.gstatic.com/shopping?q=tbn:ANd9GcQqWKdcoZTe2pfDOMt2LvjZDgVmh2mcgDuv1d6iul7tZi66RaAHKRqNLeudLoGZP7mGJDcUUJdRiGgmU3JrnJ9QmDfeJlZRzvTLFlWr4ws',
            },
            {
                'category': category_objs['DRINKS'],
                'name': 'Cold Drinks',
                'description': 'Assorted chilled carbonated sodas (Coca-Cola, Sprite, Thums Up, Fanta).',
                'price': Decimal('50.00'),
                'image_url': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=700&auto=format&fit=crop&q=80',
            },
            {
                'category': category_objs['DRINKS'],
                'name': 'Coffee',
                'description': 'Freshly brewed aromatic espresso coffee topped with thick steamed milk foam.',
                'price': Decimal('90.00'),
                'image_url': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=700&auto=format&fit=crop&q=80',
            },
            {
                'category': category_objs['DRINKS'],
                'name': 'Fresh Lime',
                'description': 'Freshly squeezed lime juice with club soda, served sweet, salted, or mixed.',
                'price': Decimal('70.00'),
                'image_url': 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=700&auto=format&fit=crop&q=80',
            },
            {
                'category': category_objs['DRINKS'],
                'name': 'Mojito (2 Flavours)',
                'description': 'Muddled mint leaves, fresh lime wedges, and sugar topped with sparkling soda water (Classic Mint or Green Apple).',
                'price': Decimal('130.00'),
                'image_url': 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=700&auto=format&fit=crop&q=80',
            },
        ]

        for item in dishes_data:
            Dish.objects.create(
                category=item['category'],
                name=item['name'],
                description=item['description'],
                price=item['price'],
                image_url=item['image_url'],
                is_available=True
            )
            self.stdout.write(f"Created: {item['name']} - ₹{item['price']}")

        self.stdout.write(self.style.SUCCESS("Database seeded with exactly the 7 categories and 36 items from your Menu Card!"))