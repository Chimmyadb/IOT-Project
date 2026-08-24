from rest_framework import serializers
from .models import *
from django.contrib.auth.hashers import make_password

class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            'id',
            'username',
            'email',
            'password',
            'phone',
            'location',
            'role',
            'is_active',
            'date_joined'
        ]

        extra_kwargs = {
            'password': {'write_only': True}
        }

    def create(self, validated_data):

        password = validated_data.pop('password')

        user = User(**validated_data)

        user.set_password(password)

        user.save()

        return user

    def update(self, instance, validated_data):

        password = validated_data.pop('password', None)

        for attr, value in validated_data.items():

            setattr(instance, attr, value)

        if password:

            instance.set_password(password)

        instance.save()

        return instance

class WellSerializer(serializers.ModelSerializer):

    class Meta:
        model = Well
        fields = '__all__'

class SensorSerializer(serializers.ModelSerializer):

    class Meta:
        model = SensorReading
        fields = '__all__'
        
class ClassificationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Classification
        fields = '__all__'

class AlertSerializer(serializers.ModelSerializer):

    class Meta:
        model = Alert
        fields = '__all__'
        
class ReportSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = Report
        fields = '__all__'
class UserAlertSerializer(serializers.ModelSerializer):
    # alert = AlertSerializer(read_only=True)

    class Meta:
        model = UserAlert
        fields = '__all__'
