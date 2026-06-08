from django.contrib import admin
from .models import SepaFile, SepaTransaction

admin.site.register(SepaFile)
admin.site.register(SepaTransaction)
