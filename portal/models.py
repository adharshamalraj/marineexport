from django.db import models


class TradeVisitor(models.Model):
    """Stores verified B2B visitors who enter via the Access Gate (no phone field)."""

    full_name = models.CharField(max_length=150)
    company_name = models.CharField(max_length=200)
    company_email = models.EmailField(max_length=254, unique=True, db_index=True)
    login_count = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    last_login_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "trade_visitors"
        ordering = ["-last_login_at"]
        verbose_name = "Trade Visitor"
        verbose_name_plural = "Trade Visitors"

    def __str__(self) -> str:
        return f"{self.full_name} ({self.company_name})"

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "fullName": self.full_name,
            "companyName": self.company_name,
            "companyEmail": self.company_email,
            "loginCount": self.login_count,
            "lastLoginAt": self.last_login_at.isoformat() if self.last_login_at else None,
        }


class BulkQuoteRequest(models.Model):
    """Stores wholesale seafood quote inquiries submitted from the catalog portal."""

    STATUS_CHOICES = [
        ("new", "New"),
        ("quoted", "Quoted"),
        ("closed", "Closed"),
    ]

    ref_code = models.CharField(max_length=32, unique=True, db_index=True)
    visitor = models.ForeignKey(
        TradeVisitor,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="quote_requests",
    )
    full_name = models.CharField(max_length=150)
    company_name = models.CharField(max_length=200)
    company_email = models.EmailField(max_length=254)
    selected_items = models.JSONField(default=list)
    preferred_format = models.CharField(max_length=80)
    quantity = models.DecimalField(max_digits=12, decimal_places=2)
    unit = models.CharField(max_length=32, default="kg")
    delivery_city = models.CharField(max_length=120)
    notes = models.TextField(blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="new")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "bulk_quote_requests"
        ordering = ["-created_at"]
        verbose_name = "Bulk Quote Request"
        verbose_name_plural = "Bulk Quote Requests"

    def __str__(self) -> str:
        return f"{self.ref_code} - {self.company_name}"
