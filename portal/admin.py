from django.contrib import admin

from .models import BulkQuoteRequest, TradeVisitor


@admin.register(TradeVisitor)
class TradeVisitorAdmin(admin.ModelAdmin):
    list_display = ("full_name", "company_name", "company_email", "login_count", "last_login_at", "created_at")
    search_fields = ("full_name", "company_name", "company_email")
    list_filter = ("created_at", "last_login_at")
    readonly_fields = ("login_count", "created_at", "last_login_at")


@admin.register(BulkQuoteRequest)
class BulkQuoteRequestAdmin(admin.ModelAdmin):
    list_display = ("ref_code", "company_name", "full_name", "preferred_format", "quantity", "unit", "delivery_city", "status", "created_at")
    search_fields = ("ref_code", "company_name", "company_email", "delivery_city", "full_name")
    list_filter = ("status", "preferred_format", "unit", "created_at")
    readonly_fields = ("ref_code", "created_at")
