from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('driver', 'Driver'),
        ('parent', 'Parent'),
    ]
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='parent')
    phone = models.CharField(max_length=20, blank=True)

    def __str__(self):
        return f"{self.username} ({self.role})"


class School(models.Model):
    name = models.CharField(max_length=200)
    address = models.TextField()
    contact_email = models.EmailField(blank=True)
    contact_phone = models.CharField(max_length=20, blank=True)
    principal_name = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Route(models.Model):
    name = models.CharField(max_length=200)
    school = models.ForeignKey(School, on_delete=models.CASCADE, related_name='routes')
    start_location = models.CharField(max_length=300)
    end_location = models.CharField(max_length=300)
    stops = models.TextField(blank=True, help_text="Comma-separated stop names")
    distance_km = models.DecimalField(max_digits=6, decimal_places=2, default=0)
    estimated_time_min = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.school.name}"


class Bus(models.Model):
    bus_number = models.CharField(max_length=50, unique=True)
    capacity = models.IntegerField(default=40)
    driver = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True,
                               limit_choices_to={'role': 'driver'}, related_name='buses')
    route = models.ForeignKey(Route, on_delete=models.SET_NULL, null=True, blank=True, related_name='buses')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Buses"

    def __str__(self):
        return self.bus_number


class Student(models.Model):
    name = models.CharField(max_length=200)
    roll_number = models.CharField(max_length=50, blank=True)
    grade = models.CharField(max_length=20)
    school = models.ForeignKey(School, on_delete=models.CASCADE, related_name='students')
    parent = models.ForeignKey(User, on_delete=models.CASCADE,
                               limit_choices_to={'role': 'parent'}, related_name='children')
    bus = models.ForeignKey(Bus, on_delete=models.SET_NULL, null=True, blank=True, related_name='students')
    pickup_address = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.school.name}"


class Trip(models.Model):
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    TYPE_CHOICES = [
        ('pickup', 'Pickup'),
        ('drop', 'Drop'),
    ]
    bus = models.ForeignKey(Bus, on_delete=models.CASCADE, related_name='trips')
    route = models.ForeignKey(Route, on_delete=models.CASCADE, related_name='trips')
    driver = models.ForeignKey(User, on_delete=models.CASCADE,
                               limit_choices_to={'role': 'driver'}, related_name='trips')
    trip_type = models.CharField(max_length=10, choices=TYPE_CHOICES, default='pickup')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    date = models.DateField()
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    students_onboard = models.ManyToManyField(Student, blank=True, related_name='trips')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Trip {self.id} - {self.bus.bus_number} ({self.date})"


class Alert(models.Model):
    ALERT_TYPES = [
        ('speed', 'Speed Violation'),
        ('deviation', 'Route Deviation'),
        ('sos', 'SOS Emergency'),
        ('delay', 'Trip Delay'),
        ('attendance', 'Attendance Issue'),
        ('general', 'General'),
    ]
    alert_type = models.CharField(max_length=20, choices=ALERT_TYPES, default='general')
    title = models.CharField(max_length=200)
    message = models.TextField()
    bus = models.ForeignKey(Bus, on_delete=models.SET_NULL, null=True, blank=True, related_name='alerts')
    trip = models.ForeignKey(Trip, on_delete=models.SET_NULL, null=True, blank=True, related_name='alerts')
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.alert_type}: {self.title}"
