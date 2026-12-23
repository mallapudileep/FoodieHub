from django.contrib.auth import authenticate, login, logout
from django.middleware.csrf import get_token
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from menu.views import ensure_database_ready
from .serializers import RegisterSerializer, UserSerializer

def _save_user_session(request, user):
    """
    Stores user identity inside the signed session cookie so any
    serverless container can immediately authenticate the user.
    """
    login(request, user)
    request.session['user_data'] = {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'password': user.password,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'is_staff': user.is_staff,
    }
    request.session.modified = True

class CSRFTokenView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        csrf_token = get_token(request)
        return Response({'csrfToken': csrf_token}, status=status.HTTP_200_OK)

class CurrentUserView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        ensure_database_ready()
        if request.user.is_authenticated:
            _save_user_session(request, request.user)
            return Response({'user': UserSerializer(request.user).data}, status=status.HTTP_200_OK)
        return Response({'user': None}, status=status.HTTP_200_OK)

class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        ensure_database_ready()
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            _save_user_session(request, user)
            return Response({
                'message': 'Registration successful.',
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        ensure_database_ready()
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')

        if not username or not password:
            return Response(
                {'error': 'Both username and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(request, username=username, password=password)
        if user is not None:
            if not user.is_active:
                return Response({'error': 'This account is deactivated.'}, status=status.HTTP_403_FORBIDDEN)
            _save_user_session(request, user)
            return Response({
                'message': 'Login successful.',
                'user': UserSerializer(user).data
            }, status=status.HTTP_200_OK)

        return Response({'error': 'Invalid username or password.'}, status=status.HTTP_401_UNAUTHORIZED)

class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        logout(request)
        return Response({'message': 'Logged out successfully.'}, status=status.HTTP_200_OK)