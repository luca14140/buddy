from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, School, Route, Bus, Student, Trip, Alert


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone', 'password', 'is_active']

    def create(self, validated_data):
        password = validated_data.pop('password', 'password123')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()
    role = serializers.CharField()


class SchoolSerializer(serializers.ModelSerializer):
    student_count = serializers.SerializerMethodField()

    class Meta:
        model = School
        fields = '__all__'

    def get_student_count(self, obj):
        return obj.students.count()


class RouteSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source='school.name', read_only=True)

    class Meta:
        model = Route
        fields = '__all__'


class BusSerializer(serializers.ModelSerializer):
    driver_name = serializers.CharField(source='driver.__str__', read_only=True)
    route_name = serializers.CharField(source='route.name', read_only=True)
    student_count = serializers.SerializerMethodField()

    class Meta:
        model = Bus
        fields = '__all__'

    def get_student_count(self, obj):
        return obj.students.count()


class StudentSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(source='school.name', read_only=True)
    parent_name = serializers.SerializerMethodField()
    bus_number = serializers.CharField(source='bus.bus_number', read_only=True)

    class Meta:
        model = Student
        fields = '__all__'

    def get_parent_name(self, obj):
        return f"{obj.parent.first_name} {obj.parent.last_name}"


class TripSerializer(serializers.ModelSerializer):
    bus_number = serializers.CharField(source='bus.bus_number', read_only=True)
    route_name = serializers.CharField(source='route.name', read_only=True)
    driver_name = serializers.SerializerMethodField()
    student_names = serializers.SerializerMethodField()

    class Meta:
        model = Trip
        fields = '__all__'

    def get_driver_name(self, obj):
        return f"{obj.driver.first_name} {obj.driver.last_name}"

    def get_student_names(self, obj):
        return [s.name for s in obj.students_onboard.all()]


class AlertSerializer(serializers.ModelSerializer):
    bus_number = serializers.CharField(source='bus.bus_number', read_only=True)

    class Meta:
        model = Alert
        fields = '__all__'


class DashboardSerializer(serializers.Serializer):
    total_schools = serializers.IntegerField()
    total_students = serializers.IntegerField()
    total_drivers = serializers.IntegerField()
    total_buses = serializers.IntegerField()
    total_routes = serializers.IntegerField()
    active_trips = serializers.IntegerField()
    recent_alerts = AlertSerializer(many=True)
