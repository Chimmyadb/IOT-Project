from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.tokens import RefreshToken

from .models import *
from .serializers import *

from django.http import HttpResponse
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch

import os
import joblib
import pandas as pd


BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(BASE_DIR, "ai", "svm_model.pkl")

SCALER_PATH = os.path.join(BASE_DIR, "ai", "scaler.pkl")

svm_model = joblib.load(MODEL_PATH)

scaler = joblib.load(SCALER_PATH)




# REGISTER
@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):

    serializer = UserSerializer(data=request.data)

    if serializer.is_valid():

        user = serializer.save()

        refresh = RefreshToken.for_user(user)

        return Response({

            "message": "User registered successfully",

            "access": str(refresh.access_token),

            "refresh": str(refresh),

            "user": {
                "id": user.id,
                "name": user.username,
                "email": user.email,
                "role": user.role
            }

        }, status=status.HTTP_201_CREATED)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# LOGIN
@api_view(['POST'])
@permission_classes([AllowAny])
def login_user(request):

    login_input = (request.data.get("email") or "").strip()
    password = request.data.get("password") or ""

    if not login_input or not password:
        return Response(
            {"error": "Email/username and password are required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = None

    # Try email first
    try:
        user = User.objects.get(email__iexact=login_input)
    except User.DoesNotExist:
        pass

    # If not found by email, try username
    if user is None:
        try:
            user = User.objects.get(username__iexact=login_input)
        except User.DoesNotExist:
            return Response(
                {"error": "Invalid credentials"},
                status=status.HTTP_401_UNAUTHORIZED
            )

    password_is_valid = user.check_password(password)

    # Some existing users may have been created with the old generic admin,
    # which stored the raw password instead of a Django password hash.
    if not password_is_valid and user.password == password:
        user.set_password(password)
        user.save(update_fields=["password"])
        password_is_valid = True

    if not password_is_valid:
        return Response(
            {"error": "Invalid credentials"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    # JWT tokens
    refresh = RefreshToken.for_user(user)

    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role
        }
    })
        
#CRUD 
def generic_api(model_class, serializer_class):

    @api_view(['GET', 'POST'])
    @authentication_classes([JWTAuthentication])
    @permission_classes([IsAuthenticated])
    def manage_view(request):

        if request.method == 'GET':
            instances = model_class.objects.all()
            serializer = serializer_class(instances, many=True)
            return Response(serializer.data)

        elif request.method == 'POST':
            serializer = serializer_class(data=request.data)

            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=201)

            return Response(serializer.errors, status=400)

    @api_view(['GET', 'PUT', 'DELETE'])
    @authentication_classes([JWTAuthentication])
    @permission_classes([IsAuthenticated])
    def manage_view_detail(request, id):

        try:
            instance = model_class.objects.get(pk=id)

        except model_class.DoesNotExist:
            return Response(
                {"error": "Object not found"},
                status=404
            )

        if request.method == 'GET':
            serializer = serializer_class(instance)
            return Response(serializer.data)

        elif request.method == 'PUT':
            serializer = serializer_class(
                instance,
                data=request.data,
                partial=True
            )

            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)

            return Response(serializer.errors, status=400)

        elif request.method == 'DELETE':
            instance.delete()

            return Response(
                {"message": "Deleted successfully"},
                status=204
            )

    return manage_view, manage_view_detail


@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def generate_report(request):

    response = HttpResponse(content_type="application/pdf")

    response["Content-Disposition"] = (
        'attachment; filename="water_quality_report.pdf"'
    )

    pdf = canvas.Canvas(response)

    pdf.setTitle("Water Quality Report")

    pdf.setFont("Helvetica-Bold",18)
    pdf.drawString(180,800,"Water Quality Monitoring Report")

    pdf.setFont("Helvetica",12)

    y = 760

    readings = SensorReading.objects.all()

    for reading in readings:

        pdf.drawString(
            40,
            y,
            f"Well : {reading.well}"
        )

        pdf.drawString(
            180,
            y,
            f"pH : {reading.ph}"
        )

        pdf.drawString(
            260,
            y,
            f"Turbidity : {reading.turbidity}"
        )

        pdf.drawString(
            420,
            y,
            f"Date : {reading.timestamp.strftime('%Y-%m-%d')}"
        )

        y -= 20

        if y < 60:
            pdf.showPage()
            y = 780

    pdf.save()

    return response

# AI

@api_view(["POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])

def predict_water(request):

    sample = pd.DataFrame([{

        "pH": request.data["pH"],

        "TDS_ppm": request.data["TDS_ppm"],

        "Turbidity_NTU": request.data["Turbidity_NTU"],

        "Temperature_C": request.data["Temperature_C"]

    }])

    sample_scaled = scaler.transform(sample)

    prediction = svm_model.predict(sample_scaled)

    status = "Safe" if prediction[0] == 1 else "Unsafe"

    return Response({
        "prediction": status
    })
    

@api_view(["GET", "POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])

def manage_sensor(request):

    if request.method == "GET":

        readings = SensorReading.objects.all()

        serializer = SensorSerializer(readings, many=True)

        return Response(serializer.data)

    serializer = SensorSerializer(data=request.data)

    if not serializer.is_valid():

        return Response(serializer.errors, status=400)

    reading = serializer.save()
    sample = pd.DataFrame([{

    "pH": reading.ph,

    "TDS_ppm": reading.tds,

    "Turbidity_NTU": reading.turbidity,

    "Temperature_C": reading.temperature

    }])

    sample_scaled = scaler.transform(sample)

    prediction = svm_model.predict(sample_scaled)

    status = "Safe" if prediction[0] == 1 else "Unsafe"
    classification=Classification.objects.create(
    reading=reading,
    status=status,
    confidence=95
    )
    
    # Create Alert Automatically
    if status == "Unsafe":

        Alert.objects.create(
            classification=classification,
            alert_type="danger",
            message=f"Unsafe water detected at {reading.well.name}. Do not drink this water."
        )

    else:

        Alert.objects.create(
            classification=classification,
            alert_type="info",
            message=f"Water quality is safe at {reading.well.name}."
        )
    return Response({
        "message": "Reading saved successfully",
        "prediction": status
    }, status=201)
#CRUD APIS

manage_users, manage_user_detail = generic_api(User, UserSerializer)
manage_well, manage_well_detail = generic_api(Well, WellSerializer)
manage_sensor, manage_sensor_detail = generic_api(SensorReading, SensorSerializer)
manage_classification, manage_classification_detail = generic_api(Classification, ClassificationSerializer)
manage_alert, manage_alert_detail = generic_api(Alert, AlertSerializer)
manage_report, manage_report_detail = generic_api(Report, ReportSerializer)
manage_user_alert, manage_user_alert_detail = generic_api(UserAlert, UserAlertSerializer)
