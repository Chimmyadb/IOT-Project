from rest_framework.decorators import api_view, permission_classes, authentication_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.views.decorators.csrf import csrf_exempt
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.tokens import RefreshToken
from django.core.mail import send_mail
from django.conf import settings

from .models import *
from .serializers import *

from django.http import HttpResponse
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
from reportlab.lib import colors
from django.db.models import Avg
from django.utils import timezone
from datetime import timedelta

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

#Report Generation and PDF Export
def _report_dates(report_type):
    """Return an inclusive reporting window for a supported report type."""
    end_date = timezone.localdate()
    days = {"daily": 1, "weekly": 7, "monthly": 30}[report_type]
    return end_date - timedelta(days=days - 1), end_date


def _report_summary(readings):
    """Build the aggregate measures used by both saved reports and the PDF."""
    if hasattr(readings, "select_related"):
        readings = readings.select_related("well", "classification")
    readings = list(readings)
    total = len(readings)
    safe_count = sum(
        1 for reading in readings
        if getattr(getattr(reading, "classification", None), "status", "") == "Safe"
    )
    unsafe_count = sum(
        1 for reading in readings
        if getattr(getattr(reading, "classification", None), "status", "") == "Unsafe"
    )

    def average(field):
        values = [getattr(reading, field) for reading in readings]
        return round(sum(values) / len(values), 2) if values else 0.0

    return {
        "total": total,
        "safe_count": safe_count,
        "unsafe_count": unsafe_count,
        "safe_percentage": round((safe_count / total) * 100, 1) if total else 0.0,
        "avg_ph": average("ph"),
        "avg_tds": average("tds"),
        "avg_turbidity": average("turbidity"),
    }


def _draw_academic_report(response, report_type, start_date, end_date, readings, report_label):
    """Produce an analytical PDF, avoiding a dump of raw readings."""
    summary = _report_summary(readings)
    pdf = canvas.Canvas(response, pagesize=(8.27 * inch, 11.69 * inch))
    width, height = 8.27 * inch, 11.69 * inch
    margin, y = 0.7 * inch, height - 0.75 * inch

    def new_page():
        nonlocal y
        pdf.showPage()
        y = height - 0.75 * inch

    def heading(text):
        nonlocal y
        if y < 1.25 * inch:
            new_page()
        pdf.setFont("Helvetica-Bold", 12)
        pdf.setFillColor(colors.HexColor("#0F5F73"))
        pdf.drawString(margin, y, text)
        pdf.setFillColor(colors.black)
        y -= 0.28 * inch

    def paragraph(text):
        nonlocal y
        pdf.setFont("Helvetica", 10)
        words, line = text.split(), ""
        for word in words:
            candidate = f"{line} {word}".strip()
            if pdf.stringWidth(candidate, "Helvetica", 10) > width - (2 * margin):
                if y < 0.7 * inch:
                    new_page()
                    pdf.setFont("Helvetica", 10)
                pdf.drawString(margin, y, line)
                y -= 0.19 * inch
                line = word
            else:
                line = candidate
        if line:
            if y < 0.7 * inch:
                new_page()
                pdf.setFont("Helvetica", 10)
            pdf.drawString(margin, y, line)
            y -= 0.26 * inch

    pdf.setTitle("Academic Water Quality Monitoring Report")
    pdf.setFont("Helvetica-Bold", 18)
    pdf.setFillColor(colors.HexColor("#0F5F73"))
    pdf.drawCentredString(width / 2, y, "Water Quality Monitoring Report")
    pdf.setFillColor(colors.black)
    y -= 0.35 * inch
    pdf.setFont("Helvetica", 10)
    pdf.drawCentredString(width / 2, y, report_label)
    y -= 0.28 * inch
    pdf.drawCentredString(width / 2, y, f"Reporting period: {start_date:%d %b %Y} – {end_date:%d %b %Y}")
    y -= 0.45 * inch

    heading("1. Purpose and scope")
    paragraph(
        "This report presents an academic summary of monitored water quality during the stated period. "
        "It evaluates the available sensor observations using descriptive statistics and recorded safety classifications; individual raw sensor rows are not reproduced."
    )
    heading("2. Methodology")
    paragraph(
        "Measurements of pH, total dissolved solids (TDS), turbidity and temperature were aggregated by monitoring site. "
        "Safety results are based on the classification recorded for each observation. Results should be interpreted as screening evidence and confirmed by laboratory testing where a health risk is suspected."
    )
    heading("3. Overall findings")
    paragraph(
        f"The system analysed {summary['total']} readings. {summary['safe_count']} were classified as safe and "
        f"{summary['unsafe_count']} as unsafe, giving a safe-reading proportion of {summary['safe_percentage']}%."
    )

    heading("4. Mean water-quality indicators")
    rows = [
        ("Indicator", "Period mean", "Screening reference"),
        ("pH", str(summary["avg_ph"]), "6.5–8.5"),
        ("TDS (ppm)", str(summary["avg_tds"]), "≤ 500 ppm"),
        ("Turbidity (NTU)", str(summary["avg_turbidity"]), "≤ 5 NTU"),
    ]
    x_positions = [margin, margin + 2.2 * inch, margin + 4.0 * inch]
    for index, row in enumerate(rows):
        if y < 0.8 * inch:
            new_page()
        pdf.setFont("Helvetica-Bold" if index == 0 else "Helvetica", 9)
        if index == 0:
            pdf.setFillColor(colors.HexColor("#D9F1F5"))
            pdf.rect(margin - 4, y - 12, width - (2 * margin) + 8, 18, fill=1, stroke=0)
            pdf.setFillColor(colors.black)
        for x, value in zip(x_positions, row):
            pdf.drawString(x, y, value)
        y -= 0.25 * inch
    y -= 0.1 * inch

    heading("5. Site-level interpretation")
    site_readings = {}
    for reading in readings:
        site_readings.setdefault(reading.well.name, []).append(reading)
    if site_readings:
        for site, values in site_readings.items():
            site_summary = _report_summary(values)
            paragraph(
                f"{site}: {site_summary['total']} readings; mean pH {site_summary['avg_ph']}; mean turbidity "
                f"{site_summary['avg_turbidity']} NTU; {site_summary['safe_percentage']}% classified safe."
            )
    else:
        paragraph("No sensor readings were available for this reporting period; no water-quality conclusion can be drawn.")

    heading("6. Conclusion and recommendations")
    if summary["total"] == 0:
        paragraph("Increase the frequency of sensor collection and repeat the assessment once adequate observations are available.")
    elif summary["unsafe_count"]:
        paragraph("Unsafe classifications were identified. Inspect affected sources, communicate precautionary advice to users, and obtain confirmatory laboratory analysis before declaring the water suitable for drinking.")
    else:
        paragraph("All classified readings in this period were safe. Continue routine monitoring and investigate promptly if pH, TDS or turbidity moves outside the screening references above.")

    pdf.setFont("Helvetica-Oblique", 8)
    pdf.drawString(margin, 0.45 * inch, "Generated by the Water Quality Monitoring System")
    pdf.save()


@api_view(["GET", "POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def generate_report(request):
    response = HttpResponse(content_type="application/pdf")
    report_type = (request.data.get("type") if request.method == "POST" else request.query_params.get("type", "daily")) or "daily"
    report_type = report_type.lower()
    if report_type not in {"daily", "weekly", "monthly"}:
        return Response({"type": "Choose Daily, Weekly, or Monthly."}, status=status.HTTP_400_BAD_REQUEST)

    start_date, end_date = _report_dates(report_type)
    readings = SensorReading.objects.filter(timestamp__date__range=(start_date, end_date))
    report_id = request.query_params.get("report_id")
    if report_id:
        try:
            saved_report = Report.objects.get(pk=report_id)
        except Report.DoesNotExist:
            return Response({"error": "Report not found."}, status=status.HTTP_404_NOT_FOUND)
        readings = readings.filter(well=saved_report.well)
        start_date, end_date = saved_report.start_date, saved_report.end_date
        report_type = saved_report.report_type

    response["Content-Disposition"] = 'attachment; filename="water_quality_academic_report.pdf"'
    _draw_academic_report(response, report_type, start_date, end_date, readings, f"{report_type.title()} academic assessment")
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

    }])

    sample_scaled = scaler.transform(sample)

    prediction = svm_model.predict(sample_scaled)

    status = "Safe" if prediction[0] == 1 else "Unsafe"

    return Response({
        "prediction": status
    })
# sensor reading API with automated email alert

@api_view(["GET", "POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@csrf_exempt
def manage_sensor(request):

    if request.method == "GET":
        readings = SensorReading.objects.all()
        serializer = SensorSerializer(readings, many=True)
        return Response(serializer.data)

    if request.method == "POST":
        if isinstance(request.data, dict):
            data = request.data.copy()
        else:
            data = dict(request.data)

        # 1. Hakikisha 'well' ipo
        if 'well' not in data or not data['well']:
            first_well = Well.objects.first()
            if first_well:
                data['well'] = first_well.id

        if 'tds' not in data or data['tds'] is None:
            data['tds'] = 250.0
        if 'ph' not in data or data['ph'] is None:
            data['ph'] = 7.0
        if 'turbidity' not in data or data['turbidity'] is None:
            data['turbidity'] = 0.0

        serializer = SensorSerializer(data=data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=400)

        reading = serializer.save()

        # 2. Machine Learning Prediction
        ph_val = reading.ph if reading.ph is not None else 7.0
        tds_val = reading.tds if reading.tds is not None else 250.0
        turb_val = reading.turbidity if reading.turbidity is not None else 0.0
        
        sample = pd.DataFrame([{
            "pH": ph_val,
            "TDS_ppm": tds_val,
            "Turbidity_NTU": turb_val,
        }])

        try:
            sample_scaled = scaler.transform(sample)
            prediction = svm_model.predict(sample_scaled)
            pred_status = "Safe" if prediction[0] == 1 else "Unsafe"
        except Exception as e:
            pred_status = "Unsafe" if (turb_val > 5.0 or ph_val < 6.5 or ph_val > 8.5) else "Safe"

        # 3. Save Classification
        classification = Classification.objects.create(
            reading=reading,
            status=pred_status,
            confidence=95
        )

        well_obj = reading.well
        well_name = well_obj.name if well_obj else "Well"

        # 4. Save Alert & AUTOMATED TRIGGERED EMAIL
        if pred_status == "Unsafe":
            Alert.objects.create(
                classification=classification,
                alert_type="danger",
                message=f"Unsafe water detected at {well_name}. Do not drink this water."
            )
            
            #SEND EMAIL AUTOMATICALLY OF RESIDENTS
            send_unsafe_water_alert_email(
                well=well_obj,
                ph_val=ph_val,
                tds_val=tds_val,
                turb_val=turb_val
            )

        else:
            Alert.objects.create(
                classification=classification,
                alert_type="info",
                message=f"Water quality is safe at {well_name}."
            )

        return Response({
            "message": "Reading saved successfully",
            "prediction": pred_status
        }, status=201)
 #email API       
from django.core.mail import send_mail
from django.conf import settings

def send_unsafe_water_alert_email(well, ph_val, tds_val, turb_val):
    if not well:
        print("No well associated with this reading.")
        return

    # 1. Pata ma-email ya wakazi (residents) wote wa kisima hiki
    residents_emails = list(
        well.residents.filter(email__isnull=False)
                      .exclude(email='')
                      .values_list('email', flat=True)
    )

    if not residents_emails:
        raise ValueError(
            f"No registered residents with valid emails found for well: {well.name}"
        )

    if not settings.EMAIL_HOST_USER or not settings.EMAIL_HOST_PASSWORD:
        raise RuntimeError(
            "SMTP is not configured. Set EMAIL_HOST_USER and EMAIL_HOST_PASSWORD in the backend environment."
        )

    # 2. Andaa Kichwa cha Habari (Subject) na Ujumbe (Message)
    subject = f" URGENT: Unsafe Water Alert at {well.name}!"
    
    message_body = (
        f"DEAR RESIDENT,\n\n"
        f"WARNING: The Groundwater Quality Monitoring System has detected UNSAFE drinking water "
        f"at your registered source ({well.name}).\n\n"
        f"--- RECENT SENSOR MEASUREMENTS ---\n"
        f"• pH Level: {ph_val}\n"
        f"• TDS: {tds_val} ppm\n"
        f"• Turbidity: {turb_val} NTU\n\n"
        f"RECOMMENDED ACTION:\n"
        f"Please AVOID using or drinking this water directly until further laboratory tests "
        f"and treatment steps are conducted by water safety authorities.\n\n"
        f"Stay Safe,\n"
        f"Groundwater Quality Monitoring Team"
    )

    # 3. Tuma Email kwa wakazi wote
    send_mail(
        subject=subject,
        message=message_body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=residents_emails,
        fail_silently=False,
    )

    return len(residents_emails)


@api_view(['POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def resend_alert_email(request, id):
    alert = Alert.objects.select_related(
        'classification__reading__well'
    ).filter(pk=id).first()

    if not alert:
        return Response({'error': 'Alert not found.'}, status=status.HTTP_404_NOT_FOUND)

    if alert.alert_type != 'danger':
        return Response(
            {'error': 'Email notifications are only available for unsafe water alerts.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    reading = alert.classification.reading

    try:
        recipient_count = send_unsafe_water_alert_email(
            well=reading.well,
            ph_val=reading.ph,
            tds_val=reading.tds,
            turb_val=reading.turbidity,
        )
    except (RuntimeError, ValueError) as error:
        return Response({'error': str(error)}, status=status.HTTP_400_BAD_REQUEST)
    except Exception:
        return Response(
            {'error': 'The SMTP server rejected the email. Check the backend log and Gmail SMTP settings.'},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    return Response({
        'message': f'Email sent to {recipient_count} resident(s).',
        'recipient_count': recipient_count,
    })
        
        
# ENDPOINTS  ZA KU-FETCH NA KU-ASSIGN RESIDENTS

@api_view(['GET'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def get_residents(request):
    try:
        # Pata watumiaji wote
        residents = User.objects.all()
        serializer = UserSerializer(residents, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def assign_resident_to_well(request):
    """
    Inaunganisha resident aliyejisajili (kupitia user_id au email) na Kisima (Well).
    """
    user_id = request.data.get("user_id")
    email = request.data.get("email")
    well_id = request.data.get("well")

    if not well_id:
        return Response({"detail": "Well ID is required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        well = Well.objects.get(pk=well_id)
    except Well.DoesNotExist:
        return Response({"detail": "Well not found."}, status=status.HTTP_404_NOT_FOUND)

    user = None
    if user_id:
        user = User.objects.filter(pk=user_id).first()
    elif email:
        user = User.objects.filter(email__iexact=email).first()

    if not user:
        return Response({"detail": "Resident/User not found."}, status=status.HTTP_404_NOT_FOUND)

    # Kuunganisha User (Resident) na Kisima (Well)
    if hasattr(well, 'residents'):
        well.residents.add(user)
    elif hasattr(user, 'well'):  
        user.well = well
        user.save()

    return Response(
        {"message": f"Resident '{user.username}' successfully assigned to well '{well.name}'."},
        status=status.HTTP_200_OK
    )


@api_view(['GET'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def resident_alerts(request):
    well = getattr(request.user, 'well', None)
    alerts = Alert.objects.select_related(
        'classification__reading__well'
    ).filter(classification__reading__well=well)
    read_alert_ids = set(
        UserAlert.objects.filter(
            user=request.user,
            alert__in=alerts,
            is_read=True,
        ).values_list('alert_id', flat=True)
    )
    data = AlertSerializer(alerts, many=True).data
    for alert_data in data:
        alert_data['read'] = alert_data['id'] in read_alert_ids
    return Response(data)

#alert read API
@api_view(['POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def mark_resident_alert_read(request, id):
    well = getattr(request.user, 'well', None)
    alert = Alert.objects.filter(
        pk=id,
        classification__reading__well=well,
    ).first()

    if not alert:
        return Response({'error': 'Alert not found.'}, status=status.HTTP_404_NOT_FOUND)

    UserAlert.objects.update_or_create(
        user=request.user,
        alert=alert,
        defaults={'is_read': True},
    )
    return Response({'id': alert.id, 'read': True})


#CRUD APIS

manage_users, manage_user_detail = generic_api(User, UserSerializer)
manage_well, manage_well_detail = generic_api(Well, WellSerializer)
#manage_sensor, manage_sensor_detail = generic_api(SensorReading, SensorSerializer)
@api_view(["GET", "POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def manage_report(request):
    """List reports or create a complete aggregate report from a simple UI request."""
    if request.method == "GET":
        reports = Report.objects.all()
        return Response(ReportSerializer(reports, many=True).data)

    report_type = (request.data.get("type") or request.data.get("report_type") or "daily").lower()
    if report_type not in {"daily", "weekly", "monthly"}:
        return Response({"type": "Choose Daily, Weekly, or Monthly."}, status=status.HTTP_400_BAD_REQUEST)

    well_id = request.data.get("well")
    well = Well.objects.filter(pk=well_id).first() if well_id else Well.objects.first()
    if not well:
        return Response(
            {"well": "Create a water source before generating a report."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    start_date, end_date = _report_dates(report_type)
    readings = SensorReading.objects.filter(
        well=well, timestamp__date__range=(start_date, end_date)
    )
    summary = _report_summary(readings)
    report = Report.objects.create(
        user=request.user,
        report_type=report_type,
        start_date=start_date,
        end_date=end_date,
        well=well,
        total_readings=summary["total"],
        safe_count=summary["safe_count"],
        unsafe_count=summary["unsafe_count"],
        safe_percentage=summary["safe_percentage"],
        avg_ph=summary["avg_ph"],
        avg_tds=summary["avg_tds"],
        avg_turbidity=summary["avg_turbidity"],
    )
    return Response(ReportSerializer(report).data, status=status.HTTP_201_CREATED)


manage_classification, manage_classification_detail = generic_api(Classification, ClassificationSerializer)
manage_alert, manage_alert_detail = generic_api(Alert, AlertSerializer)
_, manage_report_detail = generic_api(Report, ReportSerializer)
manage_user_alert, manage_user_alert_detail = generic_api(UserAlert, UserAlertSerializer)
