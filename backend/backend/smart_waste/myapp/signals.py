from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth.models import User
from .models import UserProfile
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import WastePickup, RewardHistory, UserProfile
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings

# @receiver(post_save, sender=User)
# def create_user_profile(sender, instance, created, **kwargs):
#     if created and not hasattr(instance, 'userprofile'):
#         UserProfile.objects.create(
#             user=instance,
#             name=instance.username,
#             email=instance.email,
#             role='user'
#         )
# @receiver(post_save, sender=WastePickup)
# def give_reward_on_completion(sender, instance, created, **kwargs):
#     # Run only when status is 'Completed'
#     if instance.status == "Completed" and instance.picker:
#         picker_profile = UserProfile.objects.filter(user=instance.picker, role="picker").first()
#         if picker_profile:
#             # ✅ Check if reward already exists for this pickup
#             already_rewarded = RewardHistory.objects.filter(
#                 user=instance.picker,
#                 reason=f"Reward for pickup #{instance.id}"
#             ).exists()

#             if not already_rewarded:
#                 RewardHistory.objects.create(
#                     user=instance.picker,
#                     points=10,
#                     reason=f"Reward for pickup #{instance.id}",
#                 )
@receiver(post_save, sender=WastePickup)
def give_reward_on_completion(sender, instance, created, **kwargs):
    if instance.status == "Completed" and instance.picker:
        already_rewarded = RewardHistory.objects.filter(pickup=instance).exists()
        if not already_rewarded:
            RewardHistory.objects.create(
                picker=instance.picker,
                pickup=instance,
                points=10,
                reason=f"Reward for pickup #{instance.id}",
            )

@receiver(post_save, sender=User)
def create_or_update_user_profile(sender, instance, created, **kwargs):
    if created:
        # Create profile with default data
        UserProfile.objects.create(
            user=instance,
            name=instance.username,
            email=instance.email,
        )
    else:
        # Update existing profile when User changes
        instance.userprofile.name = instance.username
        instance.userprofile.email = instance.email
        instance.userprofile.save()

# from django.db.models.signals import post_save
# from django.dispatch import receiver
# from django.contrib.auth.models import User
# from django.utils import timezone
# from .models import UserProfile
# from django.core.mail import send_mail
# from django.conf import settings


# ✅ Auto-create user profile when a new User is created
# @receiver(post_save, sender=User)
# def create_user_profile(sender, instance, created, **kwargs):
#     if created:
#         UserProfile.objects.create(
#             user=instance,
#             name=instance.username,
#             email=instance.email,
#             role='user',
#             created_at=timezone.now()
#         )

#         # Optional: notify admin that a new user registered
#         try:
#             send_mail(
#                 subject="🟢 New User Registered (Approval Pending)",
#                 message=f"A new user '{instance.username}' has registered and is waiting for approval.",
#                 from_email=settings.DEFAULT_FROM_EMAIL,
#                 recipient_list=[settings.DEFAULT_FROM_EMAIL],
#                 fail_silently=True,
#             )
#         except Exception as e:
#             print("Email error (admin notification):", e)


# ✅ Notify user when admin approves or rejects their account
@receiver(post_save, sender=UserProfile)
def notify_user_status_change(sender, instance, **kwargs):
    # When approved
    if instance.is_approved and not instance.is_rejected:
        try:
            send_mail(
                subject="✅ Account Approved - Smart Waste Management",
                message=f"Hello {instance.name},\n\nYour account has been approved! You can now log in and start using the system.\n\nThank you,\nSmart Waste Team",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[instance.email],
                fail_silently=True,
            )
            print(f"✅ Approval email sent to {instance.email}")
        except Exception as e:
            print("Email error (user approval):", e)

    # When rejected
    elif instance.is_rejected and not instance.is_approved:
        try:
            send_mail(
                subject="❌ Account Rejected - Smart Waste Management",
                message=f"Hello {instance.name},\n\nWe regret to inform you that your registration has been rejected. You may contact the admin for more details.\n\nThank you,\nSmart Waste Team",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[instance.email],
                fail_silently=True,
            )
            print(f"❌ Rejection email sent to {instance.email}")
        except Exception as e:
            print("Email error (user rejection):", e)
