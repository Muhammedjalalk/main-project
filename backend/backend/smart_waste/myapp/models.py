from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from django.db.models.signals import post_save
from django.dispatch import receiver




# ✅ 1️⃣ User Profile Model
class UserProfile(models.Model):
    ROLE_CHOICES = (
        ('user', 'User'),
        ('picker', 'Picker'),
        ('admin', 'Admin'),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=15, blank=True, null=True)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)
    is_approved = models.BooleanField(default=False)
    is_rejected = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.user.username} ({self.role})"


# ✅ 2️⃣ Waste Pickup Model
class WastePickup(models.Model):
    WASTE_TYPES = (
        ('organic', 'Organic'),
        ('plastic', 'Plastic'),
        ('ewaste', 'E-Waste'),
        ('hazardous', 'Hazardous'),
    )
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Assigned', 'Assigned'),
        ('Picked', 'Picked'),
        ('Completed', 'Completed'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='waste_pickups')
    picker = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_pickups')
    area = models.CharField(max_length=100)
    waste_type = models.CharField(max_length=50, choices=WASTE_TYPES)
    date = models.DateField()
    payment_method = models.CharField(max_length=50, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Pickup #{self.id} - {self.area} ({self.status})"


       




# ✅ 4️⃣ Arclass 
class AreaSuggestion(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='area_suggestions')
    area_name = models.CharField(max_length=255, default="Unknown Area")
    location = models.CharField(max_length=255, default="Unknown Location")

    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    # ✅ Add this new field to assign picker
    assigned_picker = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_areas',
        limit_choices_to={'userprofile__role': 'picker'},  # only pickers appear
    )

    def __str__(self):
        return f"{self.area_name} - {self.user.username}"

class Complaint(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    title = models.CharField(max_length=200)
    description = models.TextField()
    location = models.CharField(max_length=255)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    image = models.ImageField(upload_to='complaints/', null=True, blank=True)
    status = models.CharField(max_length=50, default='Pending')
    is_genuine = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)
    remarks = models.TextField(blank=True, null=True)
    assigned_to = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_complaints'
    )
    before_photo = models.ImageField(upload_to='complaints/before/', null=True, blank=True)
    after_photo = models.ImageField(upload_to='complaints/after/', null=True, blank=True)
    cleanup_note = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    reward_given = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.title} - {self.user.username}"
    


class RewardHistory(models.Model):
    picker = models.ForeignKey(User, on_delete=models.CASCADE, related_name="picker_rewards")
    pickup = models.OneToOneField(
        'WastePickup', on_delete=models.CASCADE, related_name="reward",
        null=True, blank=True
    )
    complaint = models.OneToOneField(
        Complaint, on_delete=models.CASCADE, related_name="reward_history",
        null=True, blank=True
    )
    points = models.IntegerField(default=0)
    reason = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.picker.username} - {self.points} points"



# ✅ 6️⃣ Notifications
class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification for {self.user.username}: {self.message[:50]}"


# ✅ 7️⃣ Auto Reward for Completed Pickup
@receiver(post_save, sender=WastePickup)
def give_reward_on_completion(sender, instance, **kwargs):
    if instance.status == "Completed" and instance.picker:
        already_rewarded = RewardHistory.objects.filter(pickup=instance).exists()
        if not already_rewarded:
            RewardHistory.objects.create(
                picker=instance.picker,
                pickup=instance,
                points=10,
                reason=f"Reward for pickup #{instance.id}",
            )


# # ✅ 8️⃣ Auto Reward for Genuine Complaint
# @receiver(post_save, sender=Complaint)
# def reward_on_genuine_complaint(sender, instance, **kwargs):
#     if instance.is_genuine and not RewardHistory.objects.filter(complaint=instance).exists():
#         RewardHistory.objects.create(
#             picker=instance.user,
#             complaint=instance,
#             points=15,
#             reason=f"Reward for genuine complaint #{instance.id}",
#         )
#         Notification.objects.create(
#             user=instance.user,
#             message=f"🎉 Your complaint #{instance.id} was verified as genuine! You earned 15 points.",
#         )
# def give_reward_to_picker(request):
#     complaint_id = request.data.get('complaint_id')
#     picker_id = request.data.get('picker_id')

#     complaint = Complaint.objects.get(id=complaint_id)

#     # ✅ Reward only if complaint verified and reward not yet given
#     if complaint.status == 'Verified' and not complaint.reward_given:
#         picker = User.objects.get(id=picker_id)
#         RewardHistory.objects.create(picker=picker, complaint=complaint, points=10)
#         complaint.reward_given = True
#         complaint.save()
#         return Response({'message': 'Reward given successfully'}, status=200)
#     else:
#         return Response({'error': 'Cannot give reward until complaint verified'}, status=400)


