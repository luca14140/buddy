import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'busbuddy.settings')
django.setup()

from api.models import User, School, Route, Bus, Student, Trip, Alert
from datetime import date, time

# Create demo users
admin_user, _ = User.objects.get_or_create(
    username='admin1', email='admin@busbuddy.com',
    defaults={'first_name': 'Admin', 'last_name': 'User', 'role': 'admin'}
)
admin_user.set_password('admin123')
admin_user.save()

driver1, _ = User.objects.get_or_create(
    username='driver1', email='john@busbuddy.com',
    defaults={'first_name': 'John', 'last_name': 'Smith', 'role': 'driver', 'phone': '9876543210'}
)
driver1.set_password('driver123')
driver1.save()

driver2, _ = User.objects.get_or_create(
    username='driver2', email='mike@busbuddy.com',
    defaults={'first_name': 'Mike', 'last_name': 'Johnson', 'role': 'driver', 'phone': '9876543211'}
)
driver2.set_password('driver123')
driver2.save()

parent1, _ = User.objects.get_or_create(
    username='parent1', email='sarah@example.com',
    defaults={'first_name': 'Sarah', 'last_name': 'Wilson', 'role': 'parent', 'phone': '9876543212'}
)
parent1.set_password('parent123')
parent1.save()

parent2, _ = User.objects.get_or_create(
    username='parent2', email='emma@example.com',
    defaults={'first_name': 'Emma', 'last_name': 'Davis', 'role': 'parent', 'phone': '9876543213'}
)
parent2.set_password('parent123')
parent2.save()

# Schools
school1, _ = School.objects.get_or_create(
    name='Delhi Public School',
    defaults={'address': '123 Education Lane, New Delhi', 'contact_email': 'info@dps.edu',
              'contact_phone': '011-23456789', 'principal_name': 'Dr. Sharma'}
)
school2, _ = School.objects.get_or_create(
    name='St. Xavier High School',
    defaults={'address': '456 Church Road, Mumbai', 'contact_email': 'info@stxavier.edu',
              'contact_phone': '022-98765432', 'principal_name': 'Fr. Thomas'}
)

# Routes
route1, _ = Route.objects.get_or_create(
    name='Route A - North',
    defaults={'school': school1, 'start_location': 'Connaught Place', 'end_location': 'Delhi Public School',
              'stops': 'Rajouri Garden,Patel Nagar,Karol Bagh', 'distance_km': 15.5, 'estimated_time_min': 45}
)
route2, _ = Route.objects.get_or_create(
    name='Route B - South',
    defaults={'school': school1, 'start_location': 'Saket', 'end_location': 'Delhi Public School',
              'stops': 'Green Park,Hauz Khas,SDA', 'distance_km': 12.0, 'estimated_time_min': 35}
)
route3, _ = Route.objects.get_or_create(
    name='Route C - West',
    defaults={'school': school2, 'start_location': 'Andheri', 'end_location': 'St. Xavier High School',
              'stops': 'Bandra,Khar,Santacruz', 'distance_km': 10.0, 'estimated_time_min': 30}
)

# Buses
bus1, _ = Bus.objects.get_or_create(
    bus_number='DL-01-AB-1234',
    defaults={'capacity': 40, 'driver': driver1, 'route': route1}
)
bus2, _ = Bus.objects.get_or_create(
    bus_number='DL-01-CD-5678',
    defaults={'capacity': 35, 'driver': driver2, 'route': route2}
)

# Students
s1, _ = Student.objects.get_or_create(
    name='Aarav Wilson', defaults={'roll_number': 'DPS-001', 'grade': '5th', 'school': school1,
    'parent': parent1, 'bus': bus1, 'pickup_address': '12 Rajouri Garden, Delhi'}
)
s2, _ = Student.objects.get_or_create(
    name='Priya Wilson', defaults={'roll_number': 'DPS-002', 'grade': '3rd', 'school': school1,
    'parent': parent1, 'bus': bus1, 'pickup_address': '12 Rajouri Garden, Delhi'}
)
s3, _ = Student.objects.get_or_create(
    name='Rohan Davis', defaults={'roll_number': 'DPS-010', 'grade': '6th', 'school': school1,
    'parent': parent2, 'bus': bus2, 'pickup_address': '45 Green Park, Delhi'}
)

# Trips
today = date.today()
trip1, _ = Trip.objects.get_or_create(
    bus=bus1, route=route1, driver=driver1, date=today,
    defaults={'trip_type': 'pickup', 'status': 'completed', 'start_time': time(7, 0), 'end_time': time(8, 0)}
)
trip1.students_onboard.set([s1, s2])

trip2, _ = Trip.objects.get_or_create(
    bus=bus2, route=route2, driver=driver2, date=today,
    defaults={'trip_type': 'pickup', 'status': 'in_progress', 'start_time': time(7, 15)}
)
trip2.students_onboard.set([s3])

# Alerts
Alert.objects.get_or_create(
    title='Speed Limit Exceeded', alert_type='speed',
    defaults={'message': 'Bus DL-01-AB-1234 exceeded 60 km/h speed limit near Karol Bagh.', 'bus': bus1, 'trip': trip1}
)
Alert.objects.get_or_create(
    title='Route Deviation Detected', alert_type='deviation',
    defaults={'message': 'Bus DL-01-CD-5678 deviated from planned route near Green Park.', 'bus': bus2, 'trip': trip2}
)
Alert.objects.get_or_create(
    title='Trip Delayed', alert_type='delay',
    defaults={'message': 'Route B morning pickup delayed by 15 minutes due to traffic.', 'bus': bus2}
)

print("Demo data seeded successfully!")
print(f"  Admin: admin@busbuddy.com / admin123")
print(f"  Driver: john@busbuddy.com / driver123")
print(f"  Parent: sarah@example.com / parent123")
