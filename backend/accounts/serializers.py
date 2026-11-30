from django.contrib.auth.models import User
from rest_framework import serializers
from .models import UserProfile, DoctorProfile


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "password",
            "first_name",
            "last_name",
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        return user

from .models import UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source="user.username",
        read_only=True
    )
    email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    class Meta:
        model = UserProfile
        fields = [
            "username",
            "email",
            "role",
            "phone_number",
            "is_verified",
            "created_at"
        ]


from .models import DoctorProfile, UserProfile


class DoctorRegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    phone_number = serializers.CharField(max_length=15, required=False)

    medical_registration_number = serializers.CharField(max_length=100)
    qualification = serializers.CharField(max_length=200)
    specialization = serializers.CharField(max_length=150)
    years_of_experience = serializers.IntegerField(min_value=0)
    bio = serializers.CharField(required=False, allow_blank=True)

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists.")
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("Email already registered.")
        return value

    def validate_medical_registration_number(self, value):
        if DoctorProfile.objects.filter(
            medical_registration_number=value
        ).exists():
            raise serializers.ValidationError(
                "Medical registration number already exists."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")

        phone_number = validated_data.pop("phone_number", "")
        medical_number = validated_data.pop("medical_registration_number")
        qualification = validated_data.pop("qualification")
        specialization = validated_data.pop("specialization")
        experience = validated_data.pop("years_of_experience")
        bio = validated_data.pop("bio", "")

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        user.profile.role = UserProfile.Role.DOCTOR
        user.profile.phone_number = phone_number
        user.profile.save()

        DoctorProfile.objects.create(
            user=user,
            medical_registration_number=medical_number,
            qualification=qualification,
            specialization=specialization,
            years_of_experience=experience,
            bio=bio,
            verification_status=DoctorProfile.VerificationStatus.PENDING
        )

        return user




    def to_representation(self, user):
        doctor = user.doctor_profile

        return {
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "phone_number": user.profile.phone_number,
            "medical_registration_number": doctor.medical_registration_number,
            "qualification": doctor.qualification,
            "specialization": doctor.specialization,
            "years_of_experience": doctor.years_of_experience,
            "bio": doctor.bio,
            "verification_status": doctor.verification_status
        }