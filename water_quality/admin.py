from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import *


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Water Quality Profile", {"fields": ("phone", "role")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Water Quality Profile", {"fields": ("email", "phone", "role")}),
    )
    list_display = ("email", "username", "role", "phone", "is_staff", "is_active")
    list_filter = ("role", "is_staff", "is_active")
    search_fields = ("email", "username", "phone")
    ordering = ("email",)


# Register your models here.
admin.site.register(Well)           
admin.site.register(SensorReading)
admin.site.register(Classification)
admin.site.register(Alert)
admin.site.register(UserAlert)
admin.site.register(Report)
