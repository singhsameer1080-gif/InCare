
from rest_framework import serializers

from accounts.models import UserProfile

from .models import (
    MedicalRecord,
    Hospital,
    Appointment,
)


class MedicalRecordSerializer(serializers.ModelSerializer):

    patient_name = serializers.CharField(
        source="patient.get_full_name",
        read_only=True
    )

    doctor_name = serializers.CharField(
        source="doctor.user.get_full_name",
        read_only=True
    )

    hospital_name = serializers.CharField(
        source="hospital.name",
        read_only=True
    )

    class Meta:
        model = MedicalRecord

        fields = [
            "id",
            "patient",
            "patient_name",
            "doctor",
            "doctor_name",
            "hospital",
            "hospital_name",
            "appointment",
            "diagnosis",
            "symptoms",
            "treatment",
            "clinical_notes",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "doctor",
            "patient_name",
            "doctor_name",
            "hospital_name",
            "created_at",
            "updated_at",
        ]

    def validate_patient(self, patient):

        profile = getattr(patient, "profile", None)

        if not profile or profile.role != UserProfile.Role.PATIENT:
            raise serializers.ValidationError(
                "The selected user is not a registered patient."
            )

        return patient

    def validate_hospital(self, hospital):

        if hospital.status != Hospital.Status.APPROVED:
            raise serializers.ValidationError(
                "Medical records can only be created for approved hospitals."
            )

        return hospital

    def validate(self, attrs):

        patient = attrs.get("patient")
        hospital = attrs.get("hospital")
        appointment = attrs.get("appointment")

        if appointment:

            if patient and appointment.patient_id != patient.id:
                raise serializers.ValidationError({
                    "appointment": "This appointment does not belong to the selected patient."
                })

            if hospital and appointment.hospital_id != hospital.id:
                raise serializers.ValidationError({
                    "appointment": "This appointment belongs to a different hospital."
                })

        return attrs
