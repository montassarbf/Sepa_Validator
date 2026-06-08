from django.urls import path
from .views import (
    SepaFileUploadView,
    SepaHistoryView,
    SepaStatsView,
    SepaAmountView
)

urlpatterns = [
    path('upload/', SepaFileUploadView.as_view(), name='sepa-upload'),
    path('history/', SepaHistoryView.as_view(), name='sepa-history'),
    path('stats/', SepaStatsView.as_view(), name='sepa-stats'),
    path('amounts/', SepaAmountView.as_view(), name='sepa-amounts'),
    
]
