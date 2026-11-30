
from django.contrib import admin
from .models import Hospital, DoctorAffiliation


@admin.register(Hospital)
class HospitalAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "registration_number",
        "city",
        "status",
        "created_at",
    )

    list_filter = ("status", "state", "city")

    search_fields = (
        "name",
        "registration_number",
        "email",
        "city",
    )

    readonly_fields = ("created_at", "updated_at")


@admin.register(DoctorAffiliation)
class DoctorAffiliationAdmin(admin.ModelAdmin):

    list_display = (
        "doctor",
        "hospital",
        "designation",
        "status",
        "requested_at",
    )

    list_filter = ("status", "hospital")

    search_fields = (
        "doctor__user__username",
        "hospital__name",
    )
