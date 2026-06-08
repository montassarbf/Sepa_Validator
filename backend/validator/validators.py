import os
import re
import xmlschema
from decimal import Decimal, InvalidOperation
from lxml import etree

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SCHEMA_DIR = os.path.join(BASE_DIR, 'schemas')

IBAN_REGEX = re.compile(r'^[A-Z]{2}[0-9A-Z]{13,31}$')
BIC_REGEX = re.compile(r'^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$')


def is_valid_iban(iban: str) -> bool:
    if not iban:
        return False
    iban = iban.replace(' ', '').upper()
    return bool(IBAN_REGEX.match(iban))


def is_valid_bic(bic: str) -> bool:
    if not bic:
        return True
    bic = bic.replace(' ', '').upper()
    return bool(BIC_REGEX.match(bic))


def get_element_position(elem):
    return (elem.sourceline, None) if elem is not None else (None, None)


def translate_error_message(msg):
    translations = {
        'value length cannot be lesser than 1': 'Champ vide',
        'value has to be greater or equal than Decimal(\'0\')': 'Valeur négative non autorisée',
        'does not match': 'Format invalide',
        'Invalid datetime string': 'Format de date invalide',
        'Unexpected child with tag': 'Balise inattendue',
        'value doesn\'t match any pattern of': 'Format non conforme',
        'value length cannot be greater than 35': 'Valeur trop longue (max 35 caractères)',
        'value length cannot be greater than 140': 'Valeur trop longue (max 140 caractères)'
    }
    for k, v in translations.items():
        if k in msg:
            return msg.replace(k, v)
    return msg


def detect_sepa_type_and_schema(root):
    if root.find('.//{*}CstmrCdtTrfInitn') is not None:
        return 'virement', os.path.join(SCHEMA_DIR, 'pain.001.001.09.xsd')
    if root.find('.//{*}CstmrDrctDbtInitn') is not None:
        return 'prelevement', os.path.join(SCHEMA_DIR, 'pain.008.001.02.xsd')
    return 'inconnu', None


def find_line_from_error_message(root, error):
    if error.path:
        try:
            elems = root.xpath(error.path, namespaces=root.nsmap)
            lines = [e.sourceline for e in elems if e.sourceline]
            if lines:
                return min(lines)
        except Exception:
            pass

    element_search = re.search(r"Element '(\w+)'", str(error.reason))
    if element_search:
        tag = element_search.group(1)
        candidates = root.xpath(f"//*[local-name()='{tag}']")
        lines = [c.sourceline for c in candidates if c.sourceline]
        if lines:
            return min(lines)

    return 1

from datetime import datetime

def validate_sepa_file(file_path):
    errors = []
    total_amount = 0.0
    transactions = []

    try:
        tree = etree.parse(file_path)
    except etree.XMLSyntaxError as e:
        errors.append({
            'line': e.position[0] if hasattr(e, 'position') else None,
            'column': e.position[1] if hasattr(e, 'position') else None,
            'message': f'Syntaxe XML invalide: {e.msg}',
            'type': 'Syntaxe XML'
        })
        return False, errors, None, None, 'inconnu'

    root = tree.getroot()
    sepa_type, schema_path = detect_sepa_type_and_schema(root)

    if not schema_path:
        errors.append({
            'line': 1,
            'column': None,
            'message': 'Le fichier n’est ni un virement SCT ni un prélèvement SDD reconnu.',
            'type': 'Structure XML'
        })
        return False, errors, None, None, sepa_type

    try:
        schema = xmlschema.XMLSchema(schema_path)
    except Exception as e:
        errors.append({'line': None, 'column': None, 'message': f'Erreur chargement schéma XSD: {str(e)}', 'type': 'XSD'})
        return False, errors, None, None, sepa_type

    if not schema.is_valid(file_path):
        for e in schema.iter_errors(file_path):
            err_line = find_line_from_error_message(root, e)
            msg = translate_error_message(str(e.reason))
            tag_match = re.search(r"Element '(\w+)'", str(e.reason))
            tag_name = tag_match.group(1) if tag_match else None

            if not tag_name and hasattr(e, 'elem') and e.elem is not None:
                try:
                    tag_name = etree.QName(e.elem.tag).localname
                except Exception:
                    tag_name = "Inconnu"

            value = None
            if hasattr(e, 'elem') and e.elem is not None:
                value = e.elem.text if e.elem.text is not None else None

            if tag_name:
                msg = f"[{tag_name}] {msg}"

            errors.append({
                'line': err_line,
                'column': None,
                'message': msg,
                'type': 'Structure XML',
                'field': tag_name,
                'value': value
            })
    ns = root.nsmap.get(None)
    nsmap = {'ns': ns} if ns else {}
    tag_tx = 'CdtTrfTxInf' if sepa_type == 'virement' else 'DrctDbtTxInf'
    payments = root.xpath(f'.//ns:{tag_tx}', namespaces=nsmap)

    reqd_colltn_dt_elem = root.find('.//ns:ReqdColltnDt', namespaces=nsmap)
    if reqd_colltn_dt_elem is not None and reqd_colltn_dt_elem.text:
        try:
            datetime.fromisoformat(reqd_colltn_dt_elem.text)
        except Exception:
            line = reqd_colltn_dt_elem.sourceline or 1
            errors.append({
                'line': line,
                'column': None,
                'message': '[ReqdColltnDt] Format de date invalide',
                'type': 'Date',
                'field': 'ReqdColltnDt',
                'value': reqd_colltn_dt_elem.text
            })


    # Validation date CreDtTm
    cre_dt_tm_elem = root.find('.//{*}GrpHdr/{*}CreDtTm')
    if cre_dt_tm_elem is not None and cre_dt_tm_elem.text:
        try:
            datetime.fromisoformat(cre_dt_tm_elem.text)
        except Exception:
            line = cre_dt_tm_elem.sourceline or 1
            errors.append({
                'line': line,
                'column': None,
                'message': '[CreDtTm] Format de date invalide',
                'type': 'Date',
                'field': 'CreDtTm',
                'value': cre_dt_tm_elem.text
            })

    if errors:
        return False, errors, None, None, sepa_type

    

    for idx, payment in enumerate(payments, start=1):
        amount_elem = payment.find('.//ns:InstdAmt', namespaces=nsmap)
        amount_text = amount_elem.text if amount_elem is not None else None
        amount_line, _ = get_element_position(amount_elem)
        try:
            amount = float(amount_text)
            if amount <= 0:
                errors.append({
                    'line': amount_line or 1,
                    'column': None,
                    'message': f'Transaction {idx} : Montant doit être strictement positif (valeur: {amount_text})',
                    'type': 'Montant',
                    'field': 'InstdAmt',
                    'value': amount_text
                })
        except (ValueError, TypeError):
            errors.append({
                'line': amount_line or 1,
                'column': None,
                'message': f'Transaction {idx} : Montant invalide ({amount_text})',
                'type': 'Montant',
                'field': 'InstdAmt',
                'value': amount_text
            })
            amount = 0.0

        # IBAN et BIC
        if sepa_type == 'virement':
            iban_elem = payment.find('.//ns:CdtrAcct/ns:Id/ns:IBAN', namespaces=nsmap)
            bic_elem = payment.find('.//ns:CdtrAgt/ns:FinInstnId/ns:BIC', namespaces=nsmap)
        else:
            iban_elem = payment.find('.//ns:DbtrAcct/ns:Id/ns:IBAN', namespaces=nsmap)
            bic_elem = payment.find('.//ns:DbtrAgt/ns:FinInstnId/ns:BIC', namespaces=nsmap)

        iban = iban_elem.text if iban_elem is not None else None
        iban_line, _ = get_element_position(iban_elem)
        if iban_elem is None:
            errors.append({
                'line': 1,
                'column': None,
                'message': f'Transaction {idx} : IBAN manquant',
                'type': 'IBAN',
                'field': 'IBAN',
                'value': None
            })
        elif not is_valid_iban(iban):
            errors.append({
                'line': iban_line or 1,
                'column': None,
                'message': f'Transaction {idx} : IBAN invalide ({iban})',
                'type': 'IBAN',
                'field': 'IBAN',
                'value': iban
            })

        bic = bic_elem.text if bic_elem is not None else None
        bic_line, _ = get_element_position(bic_elem)
        if bic_elem is not None and not is_valid_bic(bic):
            errors.append({
                'line': bic_line or 1,
                'column': None,
                'message': f'Transaction {idx} : BIC invalide ({bic})',
                'type': 'BIC',
                'field': 'BIC',
                'value': bic
            })

        # EndToEndId et InstrId longueur max 35
        end_to_end_elem = payment.find('.//ns:PmtId/ns:EndToEndId', namespaces=nsmap)
        instr_id_elem = payment.find('.//ns:PmtId/ns:InstrId', namespaces=nsmap)
        end_to_end = end_to_end_elem.text if end_to_end_elem is not None else ''
        instr_id = instr_id_elem.text if instr_id_elem is not None else ''

        if len(end_to_end) > 35:
            line = end_to_end_elem.sourceline if end_to_end_elem is not None else 1
            errors.append({
                'line': line,
                'column': None,
                'message': f'Transaction {idx} : EndToEndId dépasse 35 caractères ({len(end_to_end)})',
                'type': 'Références',
                'field': 'EndToEndId',
                'value': end_to_end
            })

        if len(instr_id) > 35:
            line = instr_id_elem.sourceline if instr_id_elem is not None else 1
            errors.append({
                'line': line,
                'column': None,
                'message': f'Transaction {idx} : InstrId dépasse 35 caractères ({len(instr_id)})',
                'type': 'Références',
                'field': 'InstrId',
                'value': instr_id
            })

        # Ustrd < 140 caractères
        ustrd_elem = payment.find('.//ns:RmtInf/ns:Ustrd', namespaces=nsmap)
        if ustrd_elem is not None and ustrd_elem.text:
            ustrd_text = ustrd_elem.text.strip()
            if len(ustrd_text) > 140:
                ustrd_line, _ = get_element_position(ustrd_elem)
                errors.append({
                    'line': ustrd_line or 1,
                    'column': None,
                    'message': f'Transaction {idx} : Ustrd dépasse 140 caractères ({len(ustrd_text)})',
                    'type': 'Libellé',
                    'field': 'Ustrd',
                    'value': ustrd_text
                })

        transactions.append({'amount': amount, 'iban': iban, 'bic': bic})
        total_amount += amount

    # Vérification CtrlSum (total)
    ctrl_sum_elem = root.find('.//{*}GrpHdr/{*}CtrlSum')
    if ctrl_sum_elem is not None and ctrl_sum_elem.text:
        try:
            ctrl_sum = float(ctrl_sum_elem.text)
            if ctrl_sum < 0:
                line = ctrl_sum_elem.sourceline or 1
                errors.append({
                    'line': line,
                    'column': None,
                    'message': '[CtrlSum] Somme totale négative interdite',
                    'type': 'Montant',
                    'field': 'CtrlSum',
                    'value': ctrl_sum_elem.text
                })
            elif abs(ctrl_sum - total_amount) > 0.00001:
                # tolérance très faible pour erreurs float
                line = ctrl_sum_elem.sourceline or 1
                errors.append({
                    'line': line,
                    'column': None,
                    'message': f'[CtrlSum] Somme totale ({ctrl_sum}) ne correspond pas à la somme des montants ({total_amount})',
                    'type': 'Montant',
                    'field': 'CtrlSum',
                    'value': ctrl_sum_elem.text
                })
        except (ValueError, TypeError):
            line = ctrl_sum_elem.sourceline or 1
            errors.append({
                'line': line,
                'column': None,
                'message': '[CtrlSum] Valeur invalide',
                'type': 'Montant',
                'field': 'CtrlSum',
                'value': ctrl_sum_elem.text
            })

    is_valid = len(errors) == 0
    return is_valid, errors, total_amount if is_valid else None, transactions if is_valid else None, sepa_type

#endtoendid + instid <=35
#ustrid<140
