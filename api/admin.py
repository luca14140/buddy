from django.contrib import admin
from .models import User, School, Route, Bus, Student, Trip, Alert

admin.site.register(User)
admin.site.register(School)
admin.site.register(Route)
admin.site.register(Bus)
admin.site.register(Student)
admin.site.register(Trip)
admin.site.register(Alert)
