from django.db.models.signals import post_save
from django.dispatch import receiver
from authentication.models import AssignmentSubmission, VivaQuestion, User
from .models import StudentXP, XPLog, Badge
from authentication.models import (
    AssignmentSubmission, VivaQuestion, User, 
    Task, Checkpoint, CodeReview, ProjectArtifact, Project
)

@receiver(post_save, sender=User)
def create_student_xp(sender, instance, created, **kwargs):
    if created and instance.role == 'Student':
        StudentXP.objects.create(student=instance)

@receiver(post_save, sender=AssignmentSubmission)
def award_assignment_xp(sender, instance, created, **kwargs):
    # Check if AI has verified and scored the submission
    if instance.ai_verified and instance.ai_score is not None:
        student = instance.submitted_by
        xp_profile, _ = StudentXP.objects.get_or_create(student=student)
        
        # Check if we already awarded XP for this submission
        # We use a unique description pattern to identify
        log_desc = f"Assignment: {instance.assignment.title} (ID: {instance.id})"
        if XPLog.objects.filter(student=student, description=log_desc).exists():
            return

        # Calculate XP
        base_xp = 50
        score_xp = instance.ai_score # Assuming score is 0-100
        total_award = base_xp + score_xp
        
        # Update Profile
        xp_profile.total_xp += total_award
        xp_profile.assignment_xp += total_award
        xp_profile.save()
        
        # Log it
        XPLog.objects.create(
            student=student,
            amount=total_award,
            source='ASSIGNMENT',
            description=log_desc
        )

@receiver(post_save, sender=VivaQuestion)
def award_viva_xp(sender, instance, created, **kwargs):
    # Award XP for each answered and scored question
    if instance.ai_score is not None:
        session = instance.session
        student = session.student
        xp_profile, _ = StudentXP.objects.get_or_create(student=student)
        
        log_desc = f"Viva Question ID: {instance.id}"
        if XPLog.objects.filter(student=student, description=log_desc).exists():
            return
            
        # Calculate XP: 10 XP per point (assuming score is 0-10)
        award = instance.ai_score * 10
        
        if award > 0:
            xp_profile.total_xp += award
            xp_profile.viva_xp += award
            xp_profile.save()
            
            XPLog.objects.create(
                student=student,
                amount=award,
                source='VIVA',
                description=log_desc
            )

# --- NEW XP SOURCES ---

@receiver(post_save, sender=Task)
def award_task_xp(sender, instance, created, **kwargs):
    if instance.status == 'Done':
        project = instance.project
        # Award to student owner (individual project)
        # Ideally, we should check who completed it, but Task model doesn't have 'completed_by'
        # Fallback: Award to project submission student
        if hasattr(project, 'submission') and project.submission.student:
            student = project.submission.student
            xp_profile, _ = StudentXP.objects.get_or_create(student=student)
            
            log_desc = f"Task Completed: {instance.title} (ID: {instance.id})"
            if XPLog.objects.filter(student=student, description=log_desc).exists():
                return
            
            award = 20
            xp_profile.total_xp += award
            xp_profile.save()
            
            XPLog.objects.create(
                student=student,
                amount=award,
                source='BONUS', # Classification for Tasks
                description=log_desc
            )

@receiver(post_save, sender=Checkpoint)
def award_checkpoint_xp(sender, instance, created, **kwargs):
    if instance.is_completed:
        project = instance.project
        if hasattr(project, 'submission') and project.submission.student:
            student = project.submission.student
            xp_profile, _ = StudentXP.objects.get_or_create(student=student)
            
            log_desc = f"Checkpoint Reached: {instance.title} (ID: {instance.id})"
            if XPLog.objects.filter(student=student, description=log_desc).exists():
                return
            
            award = 100
            xp_profile.total_xp += award
            xp_profile.save()
            
            XPLog.objects.create(
                student=student,
                amount=award,
                source='BONUS',
                description=log_desc
            )

@receiver(post_save, sender=CodeReview)
def award_codereview_xp(sender, instance, created, **kwargs):
    # Only award for high quality code
    if instance.quality_score >= 80:
        student = instance.student
        xp_profile, _ = StudentXP.objects.get_or_create(student=student)
        
        log_desc = f"High Quality Code Review: {instance.file_name} (ID: {instance.id})"
        if XPLog.objects.filter(student=student, description=log_desc).exists():
            return
        
        award = 50
        xp_profile.total_xp += award
        xp_profile.save()
        
        XPLog.objects.create(
            student=student,
            amount=award,
            source='BONUS',
            description=log_desc
        )

@receiver(post_save, sender=ProjectArtifact)
def award_artifact_xp(sender, instance, created, **kwargs):
    if created:
        project = instance.project
        if hasattr(project, 'submission') and project.submission.student:
            student = project.submission.student
            xp_profile, _ = StudentXP.objects.get_or_create(student=student)
            
            # Simple check to avoid spam (limit to 10 artifacts? For now just award)
            log_desc = f"Artifact Uploaded: {instance.id}"
            
            award = 25
            xp_profile.total_xp += award
            xp_profile.save()
            
            XPLog.objects.create(
                student=student,
                amount=award,
                source='BONUS',
                description=f"Uploaded Project Artifact"
            )

@receiver(post_save, sender=Project)
def award_project_completion_xp(sender, instance, created, **kwargs):
    if instance.status == 'Completed':
        if hasattr(instance, 'submission') and instance.submission.student:
            student = instance.submission.student
            xp_profile, _ = StudentXP.objects.get_or_create(student=student)
            
            log_desc = f"Project Completed: {instance.title}"
            if XPLog.objects.filter(student=student, description=log_desc).exists():
                return
            
            award = 300
            xp_profile.total_xp += award
            xp_profile.save()
            
            XPLog.objects.create(
                student=student,
                amount=award,
                source='BONUS',
                description=log_desc
            )

# --- BADGE LOGIC ---

@receiver(post_save, sender=StudentXP)
def check_badges(sender, instance, created, **kwargs):
    # Check Level Badges
    level = instance.level
    user = instance.student
    
    badges_to_check = [
        (2, "Apprentice"),
        (5, "Code Warrior"),
        (10, "Grandmaster")
    ]
    
    for lvl, badge_name in badges_to_check:
        if level >= lvl:
            badge = Badge.objects.filter(name=badge_name).first()
            if badge and not badge.owners.filter(id=user.id).exists():
                badge.owners.add(user)
                # Could log this event or send notification

    # Check Artifact Badge
    # Count artifacts for this student's projects
    artifact_count = ProjectArtifact.objects.filter(project__submission__student=user).count()
    if artifact_count >= 3:
        badge = Badge.objects.filter(name="Architect").first()
        if badge and not badge.owners.filter(id=user.id).exists():
               badge.owners.add(user)

    # Check Project Completion Badge
    completed_count = Project.objects.filter(submission__student=user, status='Completed').count()
    if completed_count >= 1:
        badge = Badge.objects.filter(name="Project Titan").first()
        if badge and not badge.owners.filter(id=user.id).exists():
            badge.owners.add(user)
