"""Views for the Cape Kumari Marine Access Gate and B2B Bulk Quotes."""
from decimal import Decimal, InvalidOperation
import json
import random

from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError
from django.http import JsonResponse
from django.shortcuts import render
from django.utils import timezone
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST

from .models import BulkQuoteRequest, TradeVisitor

SESSION_USER_KEY = "ckm_visitor_id"


def _get_session_visitor(request):
    visitor_id = request.session.get(SESSION_USER_KEY)
    if not visitor_id:
        return None
    return TradeVisitor.objects.filter(pk=visitor_id).first()


def _parse_json_body(request):
    if not request.body:
        return {}
    try:
        return json.loads(request.body.decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return None


def _generate_ref_code() -> str:
    year = timezone.now().year
    for _ in range(20):
        candidate = f"CKM-{year}-{random.randint(1000, 9999)}"
        if not BulkQuoteRequest.objects.filter(ref_code=candidate).exists():
            return candidate
    return f"CKM-{year}-{int(timezone.now().timestamp())}"


@ensure_csrf_cookie
def home(request):
    visitor = _get_session_visitor(request)
    return render(
        request,
        "index.html",
        {
            "initial_user": visitor.to_dict() if visitor else None,
        },
    )


@require_GET
def api_session(request):
    visitor = _get_session_visitor(request)
    if not visitor:
        return JsonResponse({"authenticated": False, "user": None})
    return JsonResponse({"authenticated": True, "user": visitor.to_dict()})


@require_POST
def api_login(request):
    data = _parse_json_body(request)
    if data is None:
        return JsonResponse({"ok": False, "error": "Invalid JSON payload."}, status=400)

    full_name = str(data.get("fullName", "")).strip()
    company_name = str(data.get("companyName", "")).strip()
    company_email = str(data.get("companyEmail", "")).strip().lower()

    errors = {}
    if len(full_name) < 2:
        errors["fullName"] = "Please enter your full name (at least 2 characters)."
    if len(company_name) < 2:
        errors["companyName"] = "Please enter your company or business name."
    if not company_email:
        errors["companyEmail"] = "Please enter your company email address."
    else:
        try:
            validate_email(company_email)
        except ValidationError:
            errors["companyEmail"] = "Please enter a valid company email address."

    if errors:
        return JsonResponse({"ok": False, "errors": errors}, status=400)

    visitor, created = TradeVisitor.objects.get_or_create(
        company_email=company_email,
        defaults={
            "full_name": full_name,
            "company_name": company_name,
            "login_count": 1,
        },
    )

    if not created:
        visitor.full_name = full_name
        visitor.company_name = company_name
        visitor.login_count += 1
        visitor.save(update_fields=["full_name", "company_name", "login_count", "last_login_at"])

    # Rotate session ID safely and store authenticated visitor ID
    request.session.cycle_key()
    request.session[SESSION_USER_KEY] = visitor.id

    return JsonResponse({"ok": True, "user": visitor.to_dict(), "isNewVisitor": created})


@require_POST
def api_logout(request):
    request.session.flush()
    return JsonResponse({"ok": True})


@require_POST
def api_create_quote(request):
    data = _parse_json_body(request)
    if data is None:
        return JsonResponse({"ok": False, "error": "Invalid JSON payload."}, status=400)

    full_name = str(data.get("fullName", "")).strip()
    company_name = str(data.get("companyName", "")).strip()
    company_email = str(data.get("companyEmail", "")).strip().lower()
    selected_items = data.get("selectedItems") or []
    preferred_format = str(data.get("preferredFormat", "")).strip()
    qty_raw = data.get("quantity")
    unit = str(data.get("unit", "kg")).strip() or "kg"
    delivery_city = str(data.get("deliveryCity", "")).strip()
    notes = str(data.get("notes", "")).strip()

    errors = {}
    if len(full_name) < 2:
        errors["fullName"] = "Please enter your name."
    if len(company_name) < 2:
        errors["companyName"] = "Please enter your company name."
    try:
        validate_email(company_email)
    except ValidationError:
        errors["companyEmail"] = "Please enter a valid email address."

    if not isinstance(selected_items, list):
        selected_items = []
    selected_items = [str(item).strip() for item in selected_items if str(item).strip()]
    if not selected_items:
        errors["selectedItems"] = "Please select at least one seafood item."

    if unit not in ("kg", "Metric Tons"):
        unit = "kg"

    try:
        quantity = Decimal(str(qty_raw))
        if quantity <= 0:
            raise InvalidOperation
    except (InvalidOperation, TypeError, ValueError):
        errors["quantity"] = "Enter a valid quantity."
        quantity = None

    if len(delivery_city) < 2:
        errors["deliveryCity"] = "Please enter the destination city."

    if errors:
        return JsonResponse({"ok": False, "errors": errors}, status=400)

    visitor = _get_session_visitor(request)
    if visitor is None:
        visitor = TradeVisitor.objects.filter(company_email=company_email).first()

    for _ in range(5):
        ref_code = _generate_ref_code()
        try:
            quote = BulkQuoteRequest.objects.create(
                ref_code=ref_code,
                visitor=visitor,
                full_name=full_name,
                company_name=company_name,
                company_email=company_email,
                selected_items=selected_items,
                preferred_format=preferred_format or "Fresh Chilled",
                quantity=quantity,
                unit=unit,
                delivery_city=delivery_city,
                notes=notes,
            )
            break
        except IntegrityError:
            continue
    else:
        return JsonResponse({"ok": False, "error": "Could not allocate reference code."}, status=500)

    return JsonResponse(
        {
            "ok": True,
            "quote": {
                "refCode": quote.ref_code,
                "fullName": quote.full_name,
                "companyName": quote.company_name,
                "companyEmail": quote.company_email,
                "selectedItems": quote.selected_items,
                "preferredFormat": quote.preferred_format,
                "quantity": str(quote.quantity.normalize()),
                "unit": quote.unit,
                "deliveryCity": quote.delivery_city,
                "notes": quote.notes,
                "createdAt": quote.created_at.isoformat(),
            },
        },
        status=201,
    )
