
from rest_framework import serializers
from .models import AuditLog


class AuditLogSerializer(serializers.ModelSerializer):

    actor_name = serializers.SerializerMethodField()
    patient_name = serializers.SerializerMethodField()
    hospital_name = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog

        fields = [
            "id",
            "actor",
            "actor_name",
            "patient",
            "patient_name",
            "hospital",
            "hospital_name",
            "medical_record",
            "action",
            "details",
            "created_at",
        ]

        read_only_fields = fields

    def get_actor_name(self, obj):
        return obj.actor.username if obj.actor else None

    def get_patient_name(self, obj):
        return obj.patient.username if obj.patient else None

    def get_hospital_name(self, obj):
        return obj.hospital.name if obj.hospital else None
