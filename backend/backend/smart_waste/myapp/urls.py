from django.urls import path, include
from rest_framework import routers
from .views import (
    UserComplaintViewSet, WastePickupViewSet,  PickerComplaintViewSet, AreaSuggestionViewSet,
    RewardHistoryViewSet, NotificationViewSet,
    register_user, custom_login, get_my_profile, pending_users,
    forgot_password, reset_password, approve_user, get_users_by_role,
    request_pickup, assign_picker, mark_picked, give_reward_to_picker,
    picker_rewards, AssignedComplaintListView, VerifyComplaintView,verify_complaint,assigned_pickups,assigned_areas,assign_area_to_picker
)

router = routers.DefaultRouter()
router.register(r'wastepickups', WastePickupViewSet)
router.register(r'complaints',  PickerComplaintViewSet, basename='complaints')
router.register(r'user-complaints', UserComplaintViewSet, basename='user-complaints')
router.register(r'area-suggestions', AreaSuggestionViewSet, basename='areasuggestion')

router.register(r'rewardhistory', RewardHistoryViewSet, basename='rewardhistory')
router.register(r'notifications', NotificationViewSet, basename='notifications')
router.register(r'rewards', RewardHistoryViewSet, basename='rewards')


urlpatterns = [
    path('', include(router.urls)),

    # -------------------------
    # Auth & user management
    # -------------------------
    path('register/', register_user, name='register'),
    path('login/', custom_login, name='login'),
    path('profile/', get_my_profile, name='profile'),
    path('pending-users/', pending_users, name='pending_users'),
    path('approve-user/<int:user_id>/', approve_user, name='approve_user'),
    path('get-users-by-role/', get_users_by_role, name='get_users_by_role'),
   path("assigned-pickups/", assigned_pickups, name="assigned_pickups"),
   path("assigned-areas/", assigned_areas, name="assigned_areas"),
   path("assign-area/<int:area_id>/", assign_area_to_picker, name="assign_area_to_picker"),



    # -------------------------
    # Complaints
    # -------------------------
    path("assigned-complaints/", AssignedComplaintListView.as_view(), name="assigned-complaints"),
    path("verify-complaint/<int:complaint_id>/", VerifyComplaintView.as_view(), name="verify-complaint"),

    # -------------------------
    # Password reset
    # -------------------------
    path('forgot-password/', forgot_password, name='forgot_password'),
    path('reset-password/<uidb64>/<token>/', reset_password, name='reset_password'),

    # -------------------------
    # Waste management
    # -------------------------
    path('request-pickup/', request_pickup, name='request_pickup'),
    path('assign-picker/<int:pickup_id>/', assign_picker, name='assign_picker'),
    path('mark-picked/<int:pk>/', mark_picked, name='mark_picked'),

    # -------------------------
    # Reward management
    # -------------------------
   path('give-reward/<int:pickup_id>/', give_reward_to_picker, name='give_reward'),

    path('picker-rewards/', picker_rewards, name='picker_rewards'),
    path('verify-complaint/<int:complaint_id>/', verify_complaint, name='verify_complaint'),

]
