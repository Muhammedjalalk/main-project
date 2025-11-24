from django.contrib import admin, messages
from django.core.exceptions import ValidationError
from django.forms import ModelForm
from django.contrib.auth.models import User
from django.utils.html import format_html
from django.urls import path
from django.shortcuts import redirect
from .models import (
    UserProfile, WastePickup, Complaint,
    AreaSuggestion, RewardHistory, Notification
)
from django.contrib import admin
from django.urls import path
from django.shortcuts import render
from django.utils.html import format_html
from django.contrib.auth.models import User
from .models import WastePickup, Complaint, RewardHistory, Notification, UserProfile


class CustomAdminSite(admin.AdminSite):
    site_header = "Smart Waste Management Admin"
    site_title = "Smart Waste Admin Portal"
    index_title = "Welcome to Smart Waste Management Dashboard"

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('dashboard/', self.admin_view(self.admin_dashboard), name="admin_dashboard"),
        ]
        return custom_urls + urls

    def admin_dashboard(self, request):
        # Basic stats
        total_users = User.objects.count()
        total_pickers = UserProfile.objects.filter(role='picker').count()
        total_waste_pickups = WastePickup.objects.count()
        completed_pickups = WastePickup.objects.filter(status="Completed").count()
        total_complaints = Complaint.objects.count()
        resolved_complaints = Complaint.objects.filter(status="Resolved").count()
        total_rewards = RewardHistory.objects.count()
        total_notifications = Notification.objects.count()

        # Send data to template
        context = {
            "total_users": total_users,
            "total_pickers": total_pickers,
            "total_waste_pickups": total_waste_pickups,
            "completed_pickups": completed_pickups,
            "total_complaints": total_complaints,
            "resolved_complaints": resolved_complaints,
            "total_rewards": total_rewards,
            "total_notifications": total_notifications,
        }
        return render(request, "admin/dashboard.html", context)


# ✅ Register your models normally
custom_admin_site = CustomAdminSite(name="custom_admin")


# ---------------------------------------------------------
# 1️⃣ USER PROFILE ADMIN
# ---------------------------------------------------------
@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'email', 'is_approved')
    list_filter = ('role', 'is_approved')
    search_fields = ('user__username', 'email')

    def save_model(self, request, obj, form, change):
        if not obj.user_id:
            obj.user = request.user
        super().save_model(request, obj, form, change)


# ---------------------------------------------------------
# 2️⃣ COMPLAINT ADMIN (admin assigns picker)
# ---------------------------------------------------------



@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'location', 'status', 'assigned_to', 'created_at', 'reward_action')
    list_filter = ('status', 'created_at')
    search_fields = ('title', 'location', 'user__username', 'assigned_to__username')
    readonly_fields = ('user', 'created_at')

    fields = ('user', 'title', 'description', 'location', 'status', 'assigned_to', 'created_at')

    # ✅ Limit assigned_to to pickers only
    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "assigned_to":
            picker_users = UserProfile.objects.filter(role='picker').values_list('user_id', flat=True)
            kwargs["queryset"] = User.objects.filter(id__in=picker_users)
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

    # ✅ Custom column: show reward button
    def reward_action(self, obj):
        if not RewardHistory.objects.filter(complaint=obj).exists():
            return format_html(
                f'<a class="button" href="give-reward/{obj.id}/">🎁 Give Reward</a>'
            )
        return "✅ Reward Given"
    reward_action.short_description = "Reward"

    # ✅ Handle reward button click
    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('give-reward/<int:complaint_id>/', self.admin_site.admin_view(self.give_reward), name='give_reward'),
        ]
        return custom_urls + urls

    def give_reward(self, request, complaint_id):
        try:
            complaint = Complaint.objects.get(id=complaint_id)

            # Avoid duplicates
            if RewardHistory.objects.filter(complaint=complaint).exists():
                self.message_user(request, "Reward already given for this complaint.", level=messages.WARNING)
                return redirect("..")

            # Determine picker (if assigned) or user
            picker = complaint.assigned_to or complaint.user

            # Create reward
            RewardHistory.objects.create(
                picker=picker,
                complaint=complaint,
                points=15,
                reason=f"Reward for completing complaint #{complaint.id}",
            )

            # Send notification
            Notification.objects.create(
                user=picker,
                message=f"🎉 You received 15 reward points for complaint #{complaint.id}!"
            )

            self.message_user(request, f"Reward successfully given to {picker.username}.", level=messages.SUCCESS)
            return redirect("..")

        except Exception as e:
            self.message_user(request, f"Error: {e}", level=messages.ERROR)
            return redirect("..")


# ---------------------------------------------------------
# 3️⃣ WASTE PICKUP ADMIN
# ---------------------------------------------------------


@admin.register(WastePickup)
class WastePickupAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'picker', 'waste_type', 'status', 'created_at', 'reward_action')
    list_filter = ('status', 'waste_type', 'created_at')
    search_fields = ('user__username', 'picker__username', 'area', 'waste_type')
    readonly_fields = ('created_at',)

    # ✅ Limit picker choices to users with picker role
    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "picker":
            picker_users = UserProfile.objects.filter(role='picker').values_list('user_id', flat=True)
            kwargs["queryset"] = User.objects.filter(id__in=picker_users)
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

    # ✅ Custom column: Give Reward button
    def reward_action(self, obj):
        if obj.status == "Completed" and not RewardHistory.objects.filter(pickup=obj).exists():
            return format_html(
                f'<a class="button" href="give-reward/{obj.id}/">🎁 Give Reward</a>'
            )
        elif RewardHistory.objects.filter(pickup=obj).exists():
            return "✅ Reward Given"
        return "—"
    reward_action.short_description = "Reward"

    # ✅ Add custom URL for reward action
    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('give-reward/<int:pickup_id>/', self.admin_site.admin_view(self.give_reward), name='give_reward_pickup'),
        ]
        return custom_urls + urls

    # ✅ Logic to create reward & notification
    def give_reward(self, request, pickup_id):
        try:
            pickup = WastePickup.objects.get(id=pickup_id)

            # Prevent duplicate rewards
            if RewardHistory.objects.filter(pickup=pickup).exists():
                self.message_user(request, "Reward already given for this pickup.", level=messages.WARNING)
                return redirect("..")

            # Must have picker assigned
            if not pickup.picker:
                self.message_user(request, "Cannot give reward — no picker assigned.", level=messages.ERROR)
                return redirect("..")

            # Create reward
            RewardHistory.objects.create(
                picker=pickup.picker,
                pickup=pickup,
                points=10,
                reason=f"Reward for completed pickup #{pickup.id}",
            )

            # Send notification
            Notification.objects.create(
                user=pickup.picker,
                message=f"🎉 You received 10 reward points for completing pickup #{pickup.id}!"
            )

            self.message_user(request, f"Reward successfully given to {pickup.picker.username}.", level=messages.SUCCESS)
            return redirect("..")

        except Exception as e:
            self.message_user(request, f"Error: {e}", level=messages.ERROR)
            return redirect("..")



# ---------------------------------------------------------
# 4️⃣ REWARD HISTORY ADMIN (for assigning picker rewards)
# ---------------------------------------------------------
class RewardHistoryForm(ModelForm):
    class Meta:
        model = RewardHistory
        fields = "__all__"

    def clean_pickup(self):
        pickup = self.cleaned_data.get("pickup")
        if pickup and RewardHistory.objects.filter(pickup=pickup).exclude(pk=self.instance.pk).exists():
            raise ValidationError("This pickup already has a reward assigned.")
        return pickup


@admin.register(RewardHistory)
class RewardHistoryAdmin(admin.ModelAdmin):
    form = RewardHistoryForm
    list_display = ("picker", "pickup", "complaint", "points", "reason", "created_at")
    readonly_fields = ("created_at",)
    fields = ("picker", "pickup", "complaint", "points", "reason", "created_at")


# ---------------------------------------------------------
# 5️⃣ NOTIFICATION ADMIN
# ---------------------------------------------------------
@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('user', 'message', 'created_at')
    search_fields = ('user__username', 'message')
    ordering = ('-created_at',)


# ---------------------------------------------------------
# 6️⃣ AREA SUGGESTION ADMIN
# ---------------------------------------------------------
@admin.register(AreaSuggestion)
class AreaSuggestionAdmin(admin.ModelAdmin):
    list_display = ('area_name', 'user', 'location', 'assigned_picker', 'created_at')
    list_filter = ('assigned_picker', 'created_at')
    search_fields = ('area_name', 'user__username', 'location')