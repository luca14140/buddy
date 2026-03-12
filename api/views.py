from rest_framework import viewsets, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User, School, Route, Bus, Student, Trip, Alert
from .serializers import (
    UserSerializer, LoginSerializer, SchoolSerializer, RouteSerializer,
    BusSerializer, StudentSerializer, TripSerializer, AlertSerializer,
)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    email = serializer.validated_data['email']
    password = serializer.validated_data['password']
    role = serializer.validated_data['role']

    try:
        user = User.objects.get(email=email, role=role)
    except User.DoesNotExist:
        return Response({'error': 'Invalid credentials or role'}, status=status.HTTP_401_UNAUTHORIZED)

    if not user.check_password(password):
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': UserSerializer(user).data,
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_view(request):
    serializer = UserSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': UserSerializer(user).data,
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
def dashboard_view(request):
    data = {
        'total_schools': School.objects.count(),
        'total_students': Student.objects.count(),
        'total_drivers': User.objects.filter(role='driver').count(),
        'total_buses': Bus.objects.count(),
        'total_routes': Route.objects.count(),
        'active_trips': Trip.objects.filter(status='in_progress').count(),
        'recent_alerts': AlertSerializer(Alert.objects.order_by('-created_at')[:5], many=True).data,
    }
    return Response(data)


@api_view(['GET'])
def me_view(request):
    return Response(UserSerializer(request.user).data)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        role = self.request.query_params.get('role')
        if role:
            qs = qs.filter(role=role)
        return qs


class SchoolViewSet(viewsets.ModelViewSet):
    queryset = School.objects.all().order_by('-created_at')
    serializer_class = SchoolSerializer


class RouteViewSet(viewsets.ModelViewSet):
    queryset = Route.objects.all().order_by('-created_at')
    serializer_class = RouteSerializer


class BusViewSet(viewsets.ModelViewSet):
    queryset = Bus.objects.all().order_by('-created_at')
    serializer_class = BusSerializer


class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all().order_by('-created_at')
    serializer_class = StudentSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        parent_id = self.request.query_params.get('parent')
        if parent_id:
            qs = qs.filter(parent_id=parent_id)
        return qs


class TripViewSet(viewsets.ModelViewSet):
    queryset = Trip.objects.all().order_by('-date', '-created_at')
    serializer_class = TripSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        driver_id = self.request.query_params.get('driver')
        if driver_id:
            qs = qs.filter(driver_id=driver_id)
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class AlertViewSet(viewsets.ModelViewSet):
    queryset = Alert.objects.all().order_by('-created_at')
    serializer_class = AlertSerializer
