import json
import re

from django.test import Client, TestCase

from .models import BulkQuoteRequest, TradeVisitor


class PortalFlowTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)

    def _get_csrf(self):
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)
        return res.cookies["csrftoken"].value, res.content.decode("utf-8")

    def test_home_renders_gate_without_phone_field(self):
        csrf, html = self._get_csrf()
        self.assertTrue(csrf)
        self.assertIn("Welcome to Cape Kumari Marine", html)
        self.assertIn("/static/css/styles.css", html)
        self.assertIn("/static/js/app.js", html)
        gate_html = html.split('id="gateForm"')[1].split("</form>")[0]
        self.assertEqual(
            re.findall(r'<input[^>]*name="([^"]+)"', gate_html),
            ["fullName", "companyName", "companyEmail"],
        )
        self.assertIsNone(re.search(r"phone|tel", gate_html, re.I))

    def test_login_session_quote_and_logout_flow(self):
        csrf, _ = self._get_csrf()
        headers = {"HTTP_X_CSRFTOKEN": csrf}

        # Invalid email rejected
        bad = self.client.post(
            "/api/auth/login/",
            data=json.dumps({
                "fullName": "Arjun Nair",
                "companyName": "Horizon Hospitality",
                "companyEmail": "invalid-email",
            }),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(bad.status_code, 400)
        self.assertIn("companyEmail", bad.json()["errors"])

        # Valid login creates TradeVisitor and starts session
        login_res = self.client.post(
            "/api/auth/login/",
            data=json.dumps({
                "fullName": "Arjun Nair",
                "companyName": "Horizon Hospitality",
                "companyEmail": "Procurement@HorizonHotels.in",
            }),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(login_res.status_code, 200)
        self.assertTrue(login_res.json()["ok"])
        self.assertEqual(TradeVisitor.objects.count(), 1)
        visitor = TradeVisitor.objects.first()
        self.assertEqual(visitor.company_email, "procurement@horizonhotels.in")
        self.assertEqual(visitor.login_count, 1)

        # Session endpoint confirms authenticated user
        sess = self.client.get("/api/auth/session/")
        self.assertTrue(sess.json()["authenticated"])
        self.assertEqual(sess.json()["user"]["companyName"], "Horizon Hospitality")

        # Refresh CSRF token after session rotation if needed
        csrf = self.client.cookies["csrftoken"].value
        headers = {"HTTP_X_CSRFTOKEN": csrf}

        # Quote request creates linked DB record
        quote_res = self.client.post(
            "/api/quotes/",
            data=json.dumps({
                "fullName": "Arjun Nair",
                "companyName": "Horizon Hospitality",
                "companyEmail": "procurement@horizonhotels.in",
                "selectedItems": ["Seer Fish", "Prawns / Shrimp"],
                "preferredFormat": "Mixed (Fresh & Frozen)",
                "quantity": 250,
                "unit": "kg",
                "deliveryCity": "Mumbai",
                "notes": "Weekly schedule preferred",
            }),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(quote_res.status_code, 201)
        quote_data = quote_res.json()["quote"]
        self.assertTrue(quote_data["refCode"].startswith("CKM-"))
        self.assertEqual(BulkQuoteRequest.objects.count(), 1)
        self.assertEqual(BulkQuoteRequest.objects.first().visitor, visitor)

        # Repeat login increments login_count
        login_again = self.client.post(
            "/api/auth/login/",
            data=json.dumps({
                "fullName": "Arjun Nair",
                "companyName": "Horizon Hospitality Pvt Ltd",
                "companyEmail": "procurement@horizonhotels.in",
            }),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(login_again.status_code, 200)
        visitor.refresh_from_db()
        self.assertEqual(visitor.login_count, 2)
        self.assertEqual(visitor.company_name, "Horizon Hospitality Pvt Ltd")

        # Logout clears session
        csrf = self.client.cookies["csrftoken"].value
        logout_res = self.client.post(
            "/api/auth/logout/",
            data="{}",
            content_type="application/json",
            HTTP_X_CSRFTOKEN=csrf,
        )
        self.assertEqual(logout_res.status_code, 200)
        self.assertFalse(self.client.get("/api/auth/session/").json()["authenticated"])
