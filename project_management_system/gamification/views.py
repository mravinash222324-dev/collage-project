from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import StudentXP, XPLog

from .serializers import StudentXPSerializer, LeaderboardSerializer
from authentication.models import Project, Checkpoint, Task

from django.db.models import Q
from datetime import datetime


class LeaderboardView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LeaderboardSerializer

    def get_queryset(self):
        # Return top 50 students ordered by total_xp
        return StudentXP.objects.select_related('student').order_by('-total_xp')[:50]

class StudentStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        # Ensure XP profile exists
        xp_profile, created = StudentXP.objects.get_or_create(student=user)
        
        serializer = StudentXPSerializer(xp_profile)
        return Response(serializer.data)

class AvatarUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request):
        user = request.user
        xp_profile, _ = StudentXP.objects.get_or_create(student=user)
        
        style = request.data.get('avatar_style')
        seed = request.data.get('avatar_seed')
        
        if style:
            xp_profile.avatar_style = style
        if seed:
            xp_profile.avatar_seed = seed
            
        xp_profile.save()
        
        return Response({
            'message': 'Avatar updated successfully',
            'avatar_style': xp_profile.avatar_style,
            'avatar_seed': xp_profile.avatar_seed
        })

class ProjectTimeCapsuleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        # Get the user's active project
        try:
            # Assuming one active project for now, or get the latest
            project = Project.objects.filter(
                Q(team__members=user) | Q(submission__student=user)
            ).distinct().first()
            
            if not project:
                return Response({"events": []})

            events = []

            # 1. Project Start
            events.append({
                "id": f"start-{project.id}",
                "date": project.submission.submitted_at,
                "title": "Project Inception",
                "description": f"Started working on {project.title}",
                "type": "START",
                "icon": "Rocket"
            })

            # 2. Checkpoints
            checkpoints = Checkpoint.objects.filter(project=project, is_completed=True)
            for cp in checkpoints:
                if cp.date_completed:
                    events.append({
                        "id": f"cp-{cp.id}",
                        "date": cp.date_completed,
                        "title": f"Milestone: {cp.title}",
                        "description": cp.description,
                        "type": "CHECKPOINT",
                        "icon": "Flag"
                    })

            # 3. Tasks Completed
            tasks = Task.objects.filter(project=project, status='Done')
            for task in tasks:
                events.append({
                    "id": f"task-{task.id}",
                    "date": task.created_at, # Using created_at as completion time isn't always tracked explicitly in simple models, or we could add updated_at
                    "title": "Task Conquered",
                    "description": task.title,
                    "type": "TASK",
                    "icon": "CheckCircle"
                })

            # 4. XP Gains (Significant ones)
            xp_logs = XPLog.objects.filter(student=user, amount__gte=50) # Only show big wins
            for log in xp_logs:
                events.append({
                    "id": f"xp-{log.id}",
                    "date": log.created_at,
                    "title": "Level Up Moment",
                    "description": f"Gained {log.amount} XP: {log.description}",
                    "type": "ACHIEVEMENT",
                    "icon": "Trophy"
                })

            # Sort by date
            events.sort(key=lambda x: x['date'])

            return Response({"events": events})

        except Exception as e:
            return Response({"error": str(e)}, status=500)

class BossBattleWinView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        xp_profile, _ = StudentXP.objects.get_or_create(student=user)
        
        # Award XP
        win_xp = 100
        xp_profile.total_xp += win_xp
        xp_profile.boss_battle_xp += win_xp
        xp_profile.save()
        
        # Log it
        XPLog.objects.create(
            student=user,
            amount=win_xp,
            source='BOSS_BATTLE',
            description="Defeated The Deprecator"
        )
        
        return Response({
            "message": "Victory recorded!",
            "xp_gained": win_xp,
            "total_xp": xp_profile.total_xp
        })

class ConceptMasteryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        concept_name = request.data.get('concept_name')
        project_context = request.data.get('project_context', 'General')
        score = request.data.get('score', 0)
        
        if not concept_name:
            return Response({"error": "concept_name is required"}, status=400)

        from .models import MasteredConcept
        
        # Save Mastery
        # Update if exists (maybe improved score) or create new
        mastery, created = MasteredConcept.objects.update_or_create(
            student=user,
            concept_name=concept_name,
            project_context=project_context,
            defaults={'score': score}
        )
        
        # Award XP ONLY if newly mastered or significant improvement (simplified: just once per concept/project combo)
        xp_gained = 0
        if created:
            xp_gained = 50 
            xp_profile, _ = StudentXP.objects.get_or_create(student=user)
            xp_profile.total_xp += xp_gained
            xp_profile.save()
            
            XPLog.objects.create(
                student=user,
                amount=xp_gained,
                source='BONUS',
                description=f"Mastered Concept: {concept_name}"
            )
            
        return Response({
            "message": "Concept mastery recorded",
            "xp_gained": xp_gained,
            "mastery_id": mastery.id
        })
    
    def get(self, request):
        from .models import MasteredConcept
        user = request.user
        concepts = MasteredConcept.objects.filter(student=user).order_by('-mastered_at')
        return Response([{
            "concept": c.concept_name,
            "project": c.project_context,
            "score": c.score,
            "date": c.mastered_at
        } for c in concepts])
