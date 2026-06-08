from rest_framework import serializers
from .models import SepaFile, SepaTransaction

class SepaTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = SepaTransaction
        fields = ['amount', 'iban', 'bic', 'name']

class SepaFileSerializer(serializers.ModelSerializer):
    transactions = SepaTransactionSerializer(many=True, read_only=True)
    user = serializers.StringRelatedField(read_only=True)  # Affiche username dans la réponse

    class Meta:
        model = SepaFile
        fields = [
            'id', 'user', 'name', 'file', 'xml_text', 'is_valid', 'sepa_type',
            'submission_date', 'total_amount', 'error_list', 'transactions'
        ]
        read_only_fields = ['id', 'user', 'submission_date', 'transactions']
