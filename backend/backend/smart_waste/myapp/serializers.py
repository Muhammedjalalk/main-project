from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    UserProfile, WastePickup, Complaint,
    AreaSuggestion, RewardHistory, Notification
)

# -------------------------------------------------------
#  1️⃣ USER SERIALIZER
# -------------------------------------------------------
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

# -------------------------------------------------------
# 🔟 USER REGISTRATION SERIALIZER
# -------------------------------------------------------
class RegisterSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(choices=UserProfile.ROLE_CHOICES, required=False)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'role']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        role = validated_data.pop('role', 'user')  # default role = user
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)

        # ✅ Automatically create a linked UserProfile
        UserProfile.objects.create(
            user=user,
            name=user.username,
            email=user.email,
            role=role
        )

        return user

# -------------------------------------------------------
#  2️⃣ USER PROFILE SERIALIZER
# -------------------------------------------------------
class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = UserProfile
        fields = [
            'id', 'user', 'name', 'role', 'email',
            'phone', 'is_approved', 'is_rejected', 'created_at'
        ]
        read_only_fields = ['is_approved', 'is_rejected', 'created_at']


# -------------------------------------------------------
#  3️⃣ WASTE PICKUP SERIALIZER
# -------------------------------------------------------
class WastePickupSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    picker = UserSerializer(read_only=True)

    picker_id = serializers.PrimaryKeyRelatedField(
        queryset=UserProfile.objects.filter(role="picker"),
        source='picker.user',
        write_only=True,
        required=False
    )

    class Meta:
        model = WastePickup
        fields = [
            'id', 'user', 'picker', 'picker_id',
            'waste_type', 'area', 'date', 'payment_method',
            'status', 'created_at'
        ]
        read_only_fields = ['status', 'created_at']


# -------------------------------------------------------
#  4️⃣ COMPLAINT SERIALIZER (for general use)
# -------------------------------------------------------
class ComplaintSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    picker = UserSerializer(read_only=True)

    picker_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(userprofile__role="picker"),
        source="picker",
        write_only=True,
        required=False
    )

    class Meta:
        model = Complaint
        fields = [
            "id", "user", "picker", "picker_id", "title", "description",
            "location", "latitude", "longitude",
            "image", "before_photo", "after_photo", "cleanup_note",
            "status", "created_at"
        ]
        read_only_fields = ["status", "created_at"]


# -------------------------------------------------------
#  5️⃣ USER COMPLAINT SERIALIZER (for normal users)
# -------------------------------------------------------
class UserComplaintSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Complaint
        fields = [
            "id", "user", "title", "description", "location",
            "latitude", "longitude", "image", "status", "created_at"
        ]
        read_only_fields = ["user", "status", "created_at"]


# -------------------------------------------------------
#  6️⃣ PICKER COMPLAINT SERIALIZER (for pickers)
# -------------------------------------------------------
class PickerComplaintSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    picker = UserSerializer(read_only=True)

    class Meta:
        model = Complaint
        fields = [
            "id", "user", "picker", "before_photo", "after_photo",
            "cleanup_note", "latitude", "longitude",
            "status", "created_at", "updated_at"
        ]
        read_only_fields = ["user", "picker", "status", "created_at", "updated_at"]


# -------------------------------------------------------
#  7️⃣ AREA SUGGESTION SERIALIZER
# -------------------------------------------------------
class AreaSuggestionSerializer(serializers.ModelSerializer):
    user = serializers.HiddenField(default=serializers.CurrentUserDefault())

    class Meta:
        model = AreaSuggestion
        fields = ['id', 'user', 'area_name', 'location', 'description', 'assigned_picker', 'created_at']


# -------------------------------------------------------
#  8️⃣ REWARD HISTORY SERIALIZER
# -------------------------------------------------------
class RewardHistorySerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    complaint_title = serializers.CharField(source="complaint.title", read_only=True)

    class Meta:
        model = RewardHistory
        fields = ["id", "user", "complaint_title", "points", "reason", "created_at"]


# -------------------------------------------------------
#  9️⃣ NOTIFICATION SERIALIZER
# -------------------------------------------------------
class NotificationSerializer(serializers.ModelSerializer):
    role = serializers.CharField(source='user.userprofile.role', read_only=True)
    user = UserSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = ['id', 'user', 'message', 'created_at', 'role']
