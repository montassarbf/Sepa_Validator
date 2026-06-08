from django.db import models
from django.contrib.auth.models import User
class SepaFile(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sepa_files', null=True)  # <- ajouté
    TYPE_CHOICES = [
        ('virement', 'Virement'),
        ('prelevement', 'Prélèvement'),
    ]

    name = models.CharField(max_length=255)
    file = models.FileField(upload_to='sepa_files/')
    xml_text = models.TextField(blank=True, null=True)  # Stockage du XML en texte
    is_valid = models.BooleanField(default=False)
    sepa_type = models.CharField(max_length=20, choices=TYPE_CHOICES, null=True, blank=True)
    submission_date = models.DateTimeField(auto_now_add=True)
    total_amount = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    error_list = models.JSONField(null=True, blank=True)

    def __str__(self):
        return self.name


class SepaTransaction(models.Model):
    sepa_file = models.ForeignKey(SepaFile, on_delete=models.CASCADE, related_name='transactions')
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    iban = models.CharField(max_length=34)
    bic = models.CharField(max_length=11, blank=True, null=True)
    name = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self):
        return f"{self.amount} EUR to {self.iban}"
