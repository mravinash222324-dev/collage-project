from django.urls import path
from .views import LeaderboardView, StudentStatsView, AvatarUpdateView, ProjectTimeCapsuleView, BossBattleWinView, ConceptMasteryView


urlpatterns = [
    path('leaderboard/', LeaderboardView.as_view(), name='leaderboard'),
    path('me/', StudentStatsView.as_view(), name='student-stats'),
    path('avatar/update/', AvatarUpdateView.as_view(), name='avatar-update'),
    path('time-capsule/', ProjectTimeCapsuleView.as_view(), name='time-capsule'),
    path('boss-battle/win/', BossBattleWinView.as_view(), name='boss-battle-win'),
    path('mastery/', ConceptMasteryView.as_view(), name='concept-mastery'),

]
