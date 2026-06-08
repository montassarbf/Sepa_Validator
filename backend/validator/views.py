import os
import shutil
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.generics import ListAPIView
from .models import SepaFile, SepaTransaction
from .serializers import SepaFileSerializer
from .validators import validate_sepa_file

TEMP_DIR = 'temp'
if not os.path.exists(TEMP_DIR):
    os.makedirs(TEMP_DIR)

class SepaFileUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        uploaded_file = request.FILES.get('file')
        xml_text = request.data.get('xml_text')

        if not uploaded_file and not xml_text:
            return Response({'error': 'Aucun fichier ou texte XML envoyé.'}, status=status.HTTP_400_BAD_REQUEST)

        # Assure-toi que le dossier temporaire existe avant de l'utiliser
        if not os.path.exists(TEMP_DIR):
            os.makedirs(TEMP_DIR)

        if uploaded_file:
            temp_path = os.path.join(TEMP_DIR, uploaded_file.name)
            with open(temp_path, 'wb+') as f:
                for chunk in uploaded_file.chunks():
                    f.write(chunk)
            filename = uploaded_file.name
        else:
            filename = request.data.get('filename')
            if not filename or filename.strip() == '':
                filename = 'coller_sepa.xml'
            temp_path = os.path.join(TEMP_DIR, filename)

            with open(temp_path, 'w', encoding='utf-8') as f:
                f.write(xml_text)
    


        is_valid, errors, total, transactions, sepa_type = validate_sepa_file(temp_path)

        media_subdir = 'sepa_files'
        dest_dir = os.path.join(settings.MEDIA_ROOT, media_subdir)
        os.makedirs(dest_dir, exist_ok=True)

        dest_path = os.path.join(dest_dir, filename)
        shutil.move(temp_path, dest_path)

        xml_text_to_save = xml_text if xml_text else None
        if uploaded_file:
            with open(dest_path, 'r', encoding='utf-8', errors='ignore') as f:
                xml_text_to_save = f.read()

        sepa = SepaFile.objects.create(
            user=request.user,
            name=filename,
            file=f"{media_subdir}/{filename}",
            xml_text=xml_text_to_save,
            is_valid=is_valid,
            sepa_type=sepa_type,
            error_list=errors,
            total_amount=total if is_valid else None
        )

        if is_valid and transactions:
            for tx in transactions:
                SepaTransaction.objects.create(
                    sepa_file=sepa,
                    amount=tx['amount'],
                    iban=tx['iban'],
                    bic=tx.get('bic', ''),
                    name=tx.get('name', '')
                )

        serializer = SepaFileSerializer(sepa)
        data = serializer.data
        data['file'] = request.build_absolute_uri(sepa.file.url)
        return Response(data, status=status.HTTP_201_CREATED)


# HISTORIQUE
class SepaHistoryView(ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = SepaFileSerializer

    def get_queryset(self):
        return SepaFile.objects.filter(user=self.request.user).order_by('-submission_date')

from collections import defaultdict
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import permissions
from .models import SepaFile

class SepaStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        files = SepaFile.objects.filter(user=request.user)
        total = files.count()
        valid = files.filter(is_valid=True)
        invalid = total - valid.count()
        virements = valid.filter(sepa_type='virement').count()
        prelevements = valid.filter(sepa_type='prelevement').count()
        total_amount = sum(f.total_amount or 0 for f in valid)

        daily_totals = defaultdict(float)
        for f in valid:
            date_key = f.submission_date.date().isoformat()
            daily_totals[date_key] += float(f.total_amount or 0)

        daily_amounts = [{"date": d, "amount": a} for d, a in sorted(daily_totals.items())]

        return Response({
            "total_files": total,
            "valid_files": valid.count(),
            "invalid_files": invalid,
            "valid_percentage": round((valid.count() / total) * 100, 2) if total else 0,
            "virement_count": virements,
            "prelevement_count": prelevements,
            "total_valid_amount": float(total_amount),
            "daily_amounts": daily_amounts
        })

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from .models import SepaFile

class SepaAmountView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        files = SepaFile.objects.filter(user=request.user, is_valid=True)

        total_amount = 0
        file_details = []

        for f in files:
            # Somme totale
            total_amount += float(f.total_amount or 0)

            # Récupérer les transactions
            transactions = f.transactions.all()

            # Séparer virements et prélèvements selon type fichier
            # On suppose que tous les tx d’un fichier sont du même type que f.sepa_type
            tx_virement = []
            tx_prelevement = []

            for tx in transactions:
                tx_dict = {
                    "amount": float(tx.amount),
                    "iban": tx.iban,
                    "name": tx.name or ""
                }
                if f.sepa_type == 'virement':
                    tx_virement.append(tx_dict)
                elif f.sepa_type == 'prelevement':
                    tx_prelevement.append(tx_dict)

            file_details.append({
                "id": f.id,
                "name": f.name,
                "submission_date": f.submission_date,
                "amount": float(f.total_amount or 0),
                "transaction_count": transactions.count(),
                "virements": tx_virement,
                "prelevements": tx_prelevement
            })

        return Response({
            "total_amount_all_files": total_amount,
            "files": file_details
        })
