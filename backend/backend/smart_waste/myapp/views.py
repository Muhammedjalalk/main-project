from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from django.core.mail import send_mail
from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone
from rest_framework import generics, permissions
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.views import APIView
from .serializers import UserComplaintSerializer

from .models import (
    UserProfile, WastePickup, Complaint, AreaSuggestion,
    RewardHistory, Notification
)
from .serializers import (
    UserSerializer, UserProfileSerializer, WastePickupSerializer,
    ComplaintSerializer, AreaSuggestionSerializer,
    RewardHistorySerializer, NotificationSerializer
)

# -------------------------------------------------------
#  AUTHENTICATION VIEWS
# -------------------------------------------------------
from django.contrib.auth.models import User
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import UserProfile

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.db import transaction
from .models import UserProfile
@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email')
    role = request.data.get('role', 'user').lower().strip()  # ✅ updated line

    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already exists'}, status=400)

    from django.db import transaction
    with transaction.atomic():
        user = User.objects.create_user(username=username, password=password, email=email)
        user.is_active = False
        user.save()

        if not UserProfile.objects.filter(user=user).exists():
            UserProfile.objects.create(user=user, name=username, email=email, role=role)

    return Response({'message': 'Registration successful. Awaiting admin approval.'}, status=201)



@api_view(['POST'])
@permission_classes([AllowAny])
def custom_login(request):
    print("DEBUG: Received data ->", request.data)
    print("Request content type ->", request.content_type)  # ✅ Added this

    username = request.data.get("username")
    password = request.data.get("password")

    if not username or not password:
        print("DEBUG: Missing username or password")
        return Response({"error": "Username and password are required"}, status=400)

    user = authenticate(username=username, password=password)

    if user is None:
        print("DEBUG: Authentication failed for user:", username)
        return Response({"error": "Invalid credentials"}, status=400)

    if not user.is_active:
        print("DEBUG: Inactive account for:", username)
        return Response({"error": "Your account is not approved yet"}, status=403)

    try:
        profile = UserProfile.objects.get(user=user)
    except UserProfile.DoesNotExist:
        print("DEBUG: No profile found for user:", username)
        return Response({"error": "User profile not found"}, status=404)

    refresh = RefreshToken.for_user(user)

    print(f"DEBUG: Login successful for {username} with role {profile.role}")

    return Response({
        "message": "Login successful",
        "refresh": str(refresh),
        "access": str(refresh.access_token),
        "username": user.username,
        "role": profile.role,
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_my_profile(request):
    profile = UserProfile.objects.get(user=request.user)
    serializer = UserProfileSerializer(profile)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def pending_users(request):
    users = User.objects.filter(is_active=False)
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password(request):
    email = request.data.get("email")
    try:
        user = User.objects.get(email=email)
        token = default_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        reset_link = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}/"

        send_mail(
            "Password Reset Request",
            f"Click the link to reset your password: {reset_link}",
            settings.DEFAULT_FROM_EMAIL,
            [email],
            fail_silently=False,
        )
        return Response({"success": "Password reset link sent!"})
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request, uidb64, token):
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
        if not default_token_generator.check_token(user, token):
            return Response({"error": "Invalid token"}, status=400)

        new_password = request.data.get("password")
        user.set_password(new_password)
        user.save()
        return Response({"success": "Password reset successful!"})
    except Exception:
        return Response({"error": "Something went wrong"}, status=400)
    
# myapp/views.py
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def assigned_pickups(request):
    """
    Return pickups assigned only to the logged-in picker.
    """
    user = request.user
    try:
        profile = UserProfile.objects.get(user=user)
    except UserProfile.DoesNotExist:
        return Response({"error": "Profile not found"}, status=404)

    if profile.role != "picker":
        return Response({"error": "Only pickers can view assigned pickups"}, status=403)

    pickups = WastePickup.objects.filter(picker=user).order_by('-id')
    serializer = WastePickupSerializer(pickups, many=True)
    return Response(serializer.data)

    
@api_view(['POST'])
@permission_classes([IsAdminUser])
def approve_user(request, user_id):
    try:
        profile = UserProfile.objects.get(id=user_id)
        profile.is_approved = True
        profile.is_rejected = False
        profile.save()

        # ✅ Automatically activate the related user account
        profile.user.is_active = True
        profile.user.save()

        print(f"✅ User {profile.user.username} is now active and can log in.")
        return Response({'message': 'User approved and activated successfully.'}, status=200)

    except UserProfile.DoesNotExist:
        return Response({'error': 'User not found.'}, status=404)

# -------------------------------------------------------
#  WASTE PICKUP MODULE
# -------------------------------------------------------

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def request_pickup(request):
    user = request.user
    area = request.data.get("area")
    waste_type = request.data.get("waste_type")
    date = request.data.get("date")

    if not all([area, waste_type, date]):
        return Response({"error": "All fields required"}, status=400)

    WastePickup.objects.create(
        user=user, area=area, waste_type=waste_type, date=date, status="Pending"
    )

    for admin in UserProfile.objects.filter(role='admin'):
        Notification.objects.create(
            user=admin.user,
            message=f"New pickup requested by {user.username} in {area}"
        )

    return Response({"success": "Pickup request submitted successfully!"})


@api_view(['POST'])
@permission_classes([IsAdminUser])
def assign_picker(request, pickup_id):
    picker_id = request.data.get("picker_id")
    try:
        pickup = WastePickup.objects.get(id=pickup_id)
        picker_profile = UserProfile.objects.get(id=picker_id)
        picker_user = picker_profile.user

        pickup.picker = picker_user
        pickup.status = "Assigned"
        pickup.save()

        Notification.objects.create(
            user=picker_user,
            message=f"You have been assigned a new pickup in {pickup.area}."
        )

        return Response({"success": "Picker assigned successfully!"})
    except (UserProfile.DoesNotExist, WastePickup.DoesNotExist):
        return Response({"error": "Picker or pickup not found"}, status=404)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_picked(request, pk):
    try:
        pickup = WastePickup.objects.get(pk=pk)
        profile = UserProfile.objects.get(user=request.user)

        if profile.role != "picker":
            return Response({"error": "Only pickers can mark pickups completed."}, status=403)
        if pickup.picker != request.user:
            return Response({"error": "This pickup is not assigned to you."}, status=403)

        pickup.status = "Completed"
        pickup.save()

        # Notify user + admin
        Notification.objects.create(
            user=pickup.user,
            message=f"Your pickup in {pickup.area} has been completed by {request.user.username}."
        )
        for admin in UserProfile.objects.filter(role='admin'):
            Notification.objects.create(
                user=admin.user,
                message=f"Pickup in {pickup.area} completed by {request.user.username}."
            )

        # Reward logic (consistent user field)
        RewardHistory.objects.create(user=request.user, points=10, reason=f"Completed pickup in {pickup.area}")
        RewardHistory.objects.create(user=pickup.user, points=5, reason=f"Requested pickup in {pickup.area}")

        return Response({"success": "Pickup marked as completed!"})
    except WastePickup.DoesNotExist:
        return Response({"error": "Pickup not found"}, status=404)
    except Exception as e:
        return Response({"error": str(e)}, status=400)


class WastePickupViewSet(viewsets.ModelViewSet):
    queryset = WastePickup.objects.all().order_by('-created_at')
    serializer_class = WastePickupSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        profile = UserProfile.objects.get(user=user)  # ✅ fixed line

        if profile.role == 'admin':
            return WastePickup.objects.all().order_by('-created_at')
        elif profile.role == 'picker':
            return WastePickup.objects.filter(picker=user).order_by('-created_at')
        return WastePickup.objects.filter(user=user).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, status="Pending")

# -------------------------------------------------------
#  COMPLAINTS MODULE


class ComplaintViewSet(viewsets.ModelViewSet):
    queryset = Complaint.objects.all().order_by("-created_at")
    serializer_class = ComplaintSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get_queryset(self):
        user = self.request.user
        role = getattr(user.userprofile, "role", None)

        if user.is_superuser:
            return Complaint.objects.all()
        elif role == "picker":
            return Complaint.objects.filter(picker=user)
        else:
            return Complaint.objects.filter(user=user)

    # ✅ Admin assigns picker
    @action(detail=True, methods=["post"])
    def assign_picker(self, request, pk=None):
        complaint = self.get_object()
        if not request.user.is_superuser:
            return Response({"error": "Only admin can assign pickers"}, status=403)

        picker_id = request.data.get("picker_id")
        try:
            picker = User.objects.get(id=picker_id)
        except User.DoesNotExist:
            return Response({"error": "Picker not found"}, status=404)

        complaint.picker = picker
        complaint.status = "Assigned"
        complaint.save()
        return Response({"status": "Picker assigned successfully"})

    # ✅ Picker uploads before/after photos + location + note
    @action(detail=True, methods=["post"])
    def verify_cleanup(self, request, pk=None):
        complaint = self.get_object()
        user_role = getattr(request.user.userprofile, "role", None)

        if user_role != "picker":
            return Response({"error": "Only pickers can verify cleanup"}, status=403)

        before_photo = request.FILES.get("before_photo")
        after_photo = request.FILES.get("after_photo")
        cleanup_note = request.data.get("cleanup_note")
        latitude = request.data.get("latitude")
        longitude = request.data.get("longitude")

        if before_photo:
            complaint.before_photo = before_photo
        if after_photo:
            complaint.after_photo = after_photo
        if cleanup_note:
            complaint.cleanup_note = cleanup_note
        if latitude:
            complaint.latitude = latitude
        if longitude:
            complaint.longitude = longitude

        complaint.status = "Verified"
        complaint.save()
        return Response({"status": "Cleanup verified and sent to admin"})

    # ✅ Admin approves cleanup and sends rewards
    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        complaint = self.get_object()
        if not request.user.is_superuser:
            return Response({"error": "Only admin can approve"}, status=403)

        complaint.status = "Approved"
        complaint.save()

        # Give rewards
        if complaint.picker:
            RewardHistory.objects.create(
                user=complaint.picker,
                complaint=complaint,
                points=15,
                reason=f"Cleanup approved for complaint #{complaint.id}"
            )
        RewardHistory.objects.create(
            user=complaint.user,
            complaint=complaint,
            points=10,
            reason=f"Your complaint #{complaint.id} was resolved successfully"
        )

        return Response({"status": "Approved and rewards distributed"})
    
#     from rest_framework.decorators import api_view, permission_classes
# from rest_framework.permissions import IsAuthenticated
# from rest_framework.response import Response
# from rest_framework import status

# from .models import Complaint

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_complaint(request, complaint_id):
    """
    Picker uploads before/after photos and marks complaint as completed.
    """
    try:
        complaint = Complaint.objects.get(id=complaint_id)
    except Complaint.DoesNotExist:
        return Response({"error": "Complaint not found"}, status=status.HTTP_404_NOT_FOUND)

    before_photo = request.FILES.get('before_photo')
    after_photo = request.FILES.get('after_photo')
    location = request.data.get('location')
    description = request.data.get('description')

    if before_photo:
        complaint.before_photo = before_photo
    if after_photo:
        complaint.after_photo = after_photo
    if location:
        complaint.location = location
    if description:
        complaint.cleanup_note = description

    complaint.status = "Completed"
    complaint.save()

    return Response(
        {"message": f"Complaint #{complaint_id} verified successfully."},
        status=status.HTTP_200_OK
    )
class RewardHistoryViewSet(viewsets.ModelViewSet):
    serializer_class = RewardHistorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        profile = UserProfile.objects.filter(user=user).first()

        # ✅ Admin sees all
        if user.is_superuser or (profile and profile.role == "admin"):
            return RewardHistory.objects.all()

        # ✅ Picker sees only their rewards
        if profile and profile.role == "picker":
            return RewardHistory.objects.filter(picker=user)

        # ✅ User sees only rewards for their complaints
        if profile and profile.role == "user":
            return RewardHistory.objects.filter(complaint__user=user)

        return RewardHistory.objects.none()

#  OTHER MODULES
# -------------------------------------------------------

class AreaSuggestionViewSet(viewsets.ModelViewSet):
    queryset = AreaSuggestion.objects.all()
    serializer_class = AreaSuggestionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return AreaSuggestion.objects.all()
        elif hasattr(user, 'userprofile') and user.userprofile.role == 'picker':
            return AreaSuggestion.objects.filter(assigned_picker=user)
        else:
            return AreaSuggestion.objects.filter(user=user)


        # if profile.role == 'admin':
        #     return RewardHistory.objects.all()
        # return RewardHistory.objects.filter(user=user)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def assigned_areas(request):
    """
    Return areas assigned to the picker.
    """
    user = request.user
    try:
        profile = UserProfile.objects.get(user=user)
    except UserProfile.DoesNotExist:
        return Response({"error": "Profile not found"}, status=404)

    if profile.role != "picker":
        return Response({"error": "Only pickers can view assigned areas"}, status=403)

    # Assuming you store picker-area assignments in AreaSuggestion
    areas = AreaSuggestion.objects.filter(assigned_picker=user)
    serializer = AreaSuggestionSerializer(areas, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAdminUser])
def assign_area_to_picker(request, area_id):
    picker_id = request.data.get("picker_id")

    try:
        area = AreaSuggestion.objects.get(id=area_id)
        picker_profile = UserProfile.objects.get(id=picker_id)
        picker_user = picker_profile.user

        area.assigned_picker = picker_user
        area.save()

        Notification.objects.create(
            user=picker_user,
            message=f"You have been assigned a new area: {area.area_name}"
        )

        return Response({"success": f"Area '{area.area_name}' assigned to {picker_user.username}."})
    except (AreaSuggestion.DoesNotExist, UserProfile.DoesNotExist):
        return Response({"error": "Area or picker not found"}, status=404)




class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Notification.objects.all().order_by('-created_at')
    serializer_class = NotificationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def get_users_by_role(request):
    role = request.GET.get('role')
    if not role:
        return Response({"error": "Role parameter required"}, status=400)

    users = UserProfile.objects.filter(role=role)
    serializer = UserProfileSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAdminUser])
def give_reward_to_picker(request):
    pickup_id = request.data.get('pickup_id')
    points = int(request.data.get('points', 0))
    reason = request.data.get('reason')

    if not pickup_id or not points:
        return Response({"error": "pickup_id and points are required."}, status=400)

    try:
        pickup = WastePickup.objects.get(id=pickup_id)
        if pickup.status != "Completed":
            return Response({"error": "Pickup must be completed first."}, status=400)
        if not pickup.picker:
            return Response({"error": "No picker assigned to this pickup."}, status=400)

        if RewardHistory.objects.filter(reason__icontains=f"pickup #{pickup.id}").exists():
            return Response({"error": "Reward already given for this pickup."}, status=400)

        RewardHistory.objects.create(
            user=pickup.picker,
            points=points,
            reason=reason or f"Reward for completed pickup #{pickup.id}"
        )

        return Response({"success": f"Reward of {points} points given to {pickup.picker.username}."}, status=201)
    except WastePickup.DoesNotExist:
        return Response({"error": "Pickup not found."}, status=404)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def picker_rewards(request):
    profile = UserProfile.objects.get(user=request.user)
    if profile.role != "picker":
        return Response({"error": "Access denied"}, status=403)

    rewards = RewardHistory.objects.filter(user=request.user).order_by('-created_at')
    serializer = RewardHistorySerializer(rewards, many=True)
    return Response(serializer.data)


# from rest_framework import generics, permissions


# # ✅ Assigned Complaints for Picker
# from rest_framework.permissions import IsAuthenticated

# -----------------------------
# Assigned Complaints (for Picker/Admin)
# -----------------------------

class AssignedComplaintListView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        # ✅ Get user profile safely
        profile = getattr(user, 'userprofile', None)

        if profile and profile.role == 'picker':
            complaints = Complaint.objects.filter(assigned_to=user, is_verified=False)

        elif profile and profile.role == 'admin':
            complaints = Complaint.objects.all()

        else:
            complaints = Complaint.objects.none()

        serializer = ComplaintSerializer(complaints, many=True)
        return Response(serializer.data)


class UserComplaintViewSet(viewsets.ModelViewSet):
    queryset = Complaint.objects.all()
    serializer_class = UserComplaintSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class VerifyComplaintView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, complaint_id):
        try:
            complaint = Complaint.objects.get(id=complaint_id, assigned_to=request.user)
        except Complaint.DoesNotExist:
            return Response({"error": "Complaint not found"}, status=status.HTTP_404_NOT_FOUND)

        # Save verification data
        complaint.is_verified = True
        complaint.status = "Verified"
        complaint.verification_description = request.data.get("description", "")
        complaint.verification_location = request.data.get("location", "")
        complaint.before_photo = request.data.get("before_photo")
        complaint.after_photo = request.data.get("after_photo")
        complaint.save()

        return Response({"message": "Complaint verified and sent to admin!"}, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([IsAdminUser])
def give_reward_to_picker(request, pickup_id):
    try:
        pickup = WastePickup.objects.get(id=pickup_id)
    except WastePickup.DoesNotExist:
        return Response(
            {"error": f"Waste pickup with ID {pickup_id} doesn’t exist."},
            status=status.HTTP_404_NOT_FOUND
        )

    picker = pickup.assigned_picker
    if not picker:
        return Response(
            {"error": "No picker assigned to this pickup."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Add reward points (for example 5 points)
    points = 5
    RewardHistory.objects.create(
        user=picker,
        description=f"Reward for completing pickup #{pickup_id}",
        points=points
    )

    return Response(
        {"success": f"Reward successfully given to {picker.username} (+{points} points)."},
        status=status.HTTP_200_OK
    )
# -------------------------------------------------------
#  PICKER COMPLAINT VIEWSET
# -------------------------------------------------------

class PickerComplaintViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Pickers to manage complaints assigned to them.
    """
    queryset = Complaint.objects.all().order_by('-created_at')
    serializer_class = ComplaintSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        profile = getattr(user, 'userprofile', None)

        # ✅ Admin sees all complaints
        if user.is_superuser or (profile and profile.role == 'admin'):
            return Complaint.objects.all().order_by('-created_at')

        # ✅ Picker sees only complaints assigned to them
        elif profile and profile.role == 'picker':
            return Complaint.objects.filter(picker=user).order_by('-created_at')

        # ✅ Regular user sees only their own complaints
        return Complaint.objects.filter(user=user).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    # ✅ Picker verifies cleanup (before/after photos)
    @action(detail=True, methods=['post'])
    def verify_cleanup(self, request, pk=None):
        complaint = self.get_object()
        user_profile = getattr(request.user, 'userprofile', None)

        if not user_profile or user_profile.role != 'picker':
            return Response({"error": "Only pickers can verify cleanup."}, status=403)

        before_photo = request.FILES.get('before_photo')
        after_photo = request.FILES.get('after_photo')
        cleanup_note = request.data.get('cleanup_note')
        latitude = request.data.get('latitude')
        longitude = request.data.get('longitude')

        if before_photo:
            complaint.before_photo = before_photo
        if after_photo:
            complaint.after_photo = after_photo
        if cleanup_note:
            complaint.cleanup_note = cleanup_note
        if latitude:
            complaint.latitude = latitude
        if longitude:
            complaint.longitude = longitude

        complaint.status = "Verified"
        complaint.save()

        return Response({"success": "Cleanup verified successfully."}, status=200)
