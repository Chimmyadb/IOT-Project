from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):

    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('resident', 'Resident'),
    )
    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )
    location= models.CharField(
        max_length=255,
        blank=True,
        null=True
    )
   
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='resident'
    )
    well = models.ForeignKey(
        'Well',
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='residents'
    )
    email = models.EmailField(
        unique=True
    )

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
        

    class Meta:
        db_table = 'users'
       

    def __str__(self):
        return self.email



class Well(models.Model):

    name = models.CharField(max_length=100)

    location = models.CharField(max_length=255)

    description = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        db_table = 'wells'

    def __str__(self):
        return self.name


class SensorReading(models.Model):

    well = models.ForeignKey(
        Well,
        on_delete=models.CASCADE,
        related_name='readings'
    )

    ph = models.FloatField()

    tds = models.FloatField(
        verbose_name="Total Dissolved Solids"
    )

    turbidity = models.FloatField()

    timestamp = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        db_table = 'sensor_readings'
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.well.name} - pH {self.ph}"


class Classification(models.Model):

    STATUS_CHOICES = (
        ('Safe', 'Safe'),
        ('Unsafe', 'Unsafe'),
    )

    reading = models.OneToOneField(
        SensorReading,
        on_delete=models.CASCADE,
        related_name='classification'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES
    )

    confidence = models.FloatField(
        help_text="AI prediction confidence (%)"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        db_table = 'classifications'

    def __str__(self):
        return self.status


class Alert(models.Model):

    ALERT_TYPES = (
        ('warning', 'Warning'),
        ('danger', 'Danger'),
        ('info', 'Information'),
    )

    classification = models.ForeignKey(
        Classification,
        on_delete=models.CASCADE,
        related_name='alerts'
    )

    alert_type = models.CharField(
        max_length=20,
        choices=ALERT_TYPES,
        default='warning'
    )

    message = models.TextField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        db_table = 'alerts'
        ordering = ['-created_at']

    def __str__(self):
        return self.message


class UserAlert(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )

    alert = models.ForeignKey(
        Alert,
        on_delete=models.CASCADE
    )

    is_read = models.BooleanField(
        default=False
    )

    sent_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        db_table = 'user_alerts'

    def __str__(self):
        return f"{self.user.email} Alert"


class Report(models.Model):

    REPORT_TYPES = (
        ('daily', 'Daily'),
        ('weekly', 'Weekly'),
        ('monthly', 'Monthly'),
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )

    report_type = models.CharField(
        max_length=20,
        choices=REPORT_TYPES
    )

    start_date = models.DateField()

    end_date = models.DateField()

    well = models.ForeignKey(
        Well,
        on_delete=models.CASCADE
    )

    total_readings = models.IntegerField()

    safe_count = models.IntegerField()

    unsafe_count = models.IntegerField()

    safe_percentage = models.FloatField()

    avg_ph = models.FloatField()

    avg_tds = models.FloatField()

    avg_turbidity = models.FloatField()

    generated_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        db_table = 'reports'
        ordering = ['-generated_at']

    def __str__(self):
        return f"{self.report_type} Report"
    
