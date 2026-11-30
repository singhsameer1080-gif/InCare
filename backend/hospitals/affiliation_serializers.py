
from rest_framework import serializers

from .models import DoctorAffiliation, Hospital


class DoctorAffiliationSerializer(serializers.ModelSerializer):

    doctor_name = serializers.CharField(
        source="doctor.user.get_full_name",
        read_only=True
    )

    hospital_name = serializers.CharField(
        source="hospital.name",
        read_only=True
    )

    class Meta:
        model = DoctorAffiliation

        fields = [
            "id",
            "doctor",
            "doctor_name",
            "hospital",
            "hospital_name",
            "designation",
            "status",
            "requested_at",
            "reviewed_at",
        ]

        read_only_fields = [
            "id",
            "doctor",
            "doctor_name",
            "hospital_name",
            "status",
            "requested_at",
            "reviewed_at",
        ]

    def validate_hospital(self, hospital):

        if hospital.status != Hospital.Status.APPROVED:
            raise serializers.ValidationError(
                "You can only request affiliation with an approved hospital."
            )

        return hospital

    def validate_designation(self, designation):

        if not designation.strip():
            raise serializers.ValidationError(
                "Designation cannot be empty."
            )

        return designation.strip()
