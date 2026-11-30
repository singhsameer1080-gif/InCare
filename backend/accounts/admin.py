
from django.contrib import admin
from .models import UserProfile, DoctorProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):

    list_display = (
        "user",
        "role",
        "phone_number",
        "is_verified",
        "created_at",
    )

    list_filter = ("role", "is_verified")
    search_fields = ("user__username", "phone_number")


@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):

    list_display = (
        "user",
        "medical_registration_number",
        "specialization",
        "verification_status",
    )

    list_filter = ("verification_status", "specialization")

    search_fields = (
        "user__username",
        "medical_registration_number",
        "specialization",
    )
