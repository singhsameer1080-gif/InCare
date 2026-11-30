
from datetime import datetime

from django.utils import timezone

from rest_framework import serializers

from .models import (
    Appointment,
    Hospital,
    DoctorAffiliation,
)


# =====================================================
# APPOINTMENT SERIALIZER
# =====================================================

class AppointmentSerializer(serializers.ModelSerializer):

    doctor_name = serializers.CharField(
        source="doctor.user.get_full_name",
        read_only=True
    )

    hospital_name = serializers.CharField(
        source="hospital.name",
        read_only=True
    )

    patient_name = serializers.CharField(
        source="patient.get_full_name",
        read_only=True
    )

    class Meta:
        model = Appointment

        fields = [
            "id",
            "patient",
            "patient_name",
            "doctor",
            "doctor_name",
            "hospital",
            "hospital_name",
            "appointment_date",
            "appointment_time",
            "reason",
            "status",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "patient",
            "patient_name",
            "status",
            "created_at",
        ]

    def validate(self, attrs):

        doctor = attrs.get("doctor")
        hospital = attrs.get("hospital")
        appointment_date = attrs.get("appointment_date")
        appointment_time = attrs.get("appointment_time")

        if hospital.status != Hospital.Status.APPROVED:
            raise serializers.ValidationError({
                "hospital": "Hospital is not approved."
            })

        affiliated = DoctorAffiliation.objects.filter(
            doctor=doctor,
            hospital=hospital,
            status=DoctorAffiliation.Status.APPROVED,
            hospital__status=Hospital.Status.APPROVED,
        ).exists()

        if not affiliated:
            raise serializers.ValidationError({
                "doctor": (
                    "Doctor does not have an approved "
                    "affiliation with this hospital."
                )
            })

        appointment_datetime = timezone.make_aware(
            datetime.combine(
                appointment_date,
                appointment_time
            ),
            timezone.get_current_timezone()
        )

        if appointment_datetime <= timezone.now():
            raise serializers.ValidationError({
                "appointment_date": (
                    "Appointment must be scheduled in the future."
                )
            })

        return attrs


# =====================================================
# HOSPITAL DOCTOR SERIALIZER
# =====================================================

class HospitalDoctorSerializer(serializers.ModelSerializer):

    doctor_id = serializers.IntegerField(
        source="doctor.id",
        read_only=True
    )

    doctor_name = serializers.CharField(
        source="doctor.user.get_full_name",
        read_only=True
    )

    designation = serializers.CharField(
        read_only=True
    )

    class Meta:
        model = DoctorAffiliation

        fields = [
            "doctor_id",
            "doctor_name",
            "designation",
        ]


# =====================================================
# HOSPITAL LIST SERIALIZER
# =====================================================

class HospitalListSerializer(serializers.ModelSerializer):

    doctors = serializers.SerializerMethodField()

    class Meta:
        model = Hospital

        fields = [
            "id",
            "name",
            "address",
            "city",
            "state",
            "doctors",
        ]

    def get_doctors(self, hospital):

        affiliations = DoctorAffiliation.objects.filter(
            hospital=hospital,
            status=DoctorAffiliation.Status.APPROVED,
            hospital__status=Hospital.Status.APPROVED,
        ).select_related(
            "doctor__user"
        )

        return HospitalDoctorSerializer(
            affiliations,
            many=True
        ).data
