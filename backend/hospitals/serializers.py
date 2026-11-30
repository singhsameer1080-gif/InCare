
from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import serializers

from accounts.models import UserProfile
from .models import Hospital, PatientRecordAccess


class HospitalRegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, min_length=8)

    name = serializers.CharField(max_length=200)
    registration_number = serializers.CharField(max_length=100)
    email = serializers.EmailField()
    phone_number = serializers.CharField(max_length=15)

    address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    pincode = serializers.CharField(max_length=10)
    description = serializers.CharField(
        required=False,
        allow_blank=True
    )

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError(
                "Username already exists."
            )
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "Email already registered."
            )

        if Hospital.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "Hospital email already registered."
            )

        return value

    def validate_registration_number(self, value):
        if Hospital.objects.filter(
            registration_number=value
        ).exists():
            raise serializers.ValidationError(
                "Hospital registration number already exists."
            )
        return value

    @transaction.atomic
    def create(self, validated_data):
        password = validated_data.pop("password")
        username = validated_data.pop("username")
        email = validated_data["email"]
        phone_number = validated_data["phone_number"]

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password
        )

        user.profile.role = UserProfile.Role.HOSPITAL_ADMIN
        user.profile.phone_number = phone_number
        user.profile.save()

        hospital = Hospital.objects.create(
            created_by=user,
            status=Hospital.Status.PENDING,
            **validated_data
        )

        return hospital

    def to_representation(self, hospital):
        return {
            "message": "Hospital registration submitted successfully.",
            "hospital_id": hospital.id,
            "hospital_name": hospital.name,
            "registration_number": hospital.registration_number,
            "email": hospital.email,
            "status": hospital.status
        }


class PatientRecordAccessSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(
        source="doctor.user.get_full_name",
        read_only=True
    )

    hospital_name = serializers.CharField(
        source="hospital.name",
        read_only=True
    )

    class Meta:
        model = PatientRecordAccess
        fields = [
            "id",
            "patient",
            "doctor",
            "doctor_name",
            "hospital",
            "hospital_name",
            "is_active",
            "granted_at",
            "revoked_at",
        ]

        read_only_fields = [
            "id",
            "patient",
            "doctor_name",
            "hospital_name",
            "is_active",
            "granted_at",
            "revoked_at",
        ]
