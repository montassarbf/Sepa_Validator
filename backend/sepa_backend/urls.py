from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),                      # ← ✅ Ajout du panneau d'administration
    path('api/auth/', include('accounts.urls')),          # ← Authentification (register, login...)
    path('api/', include('validator.urls')),              # ← Autres routes de ton app validator
]+ static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
