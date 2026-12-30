# Cape Kumari Marine — B2B Seafood & Marine Exports Portal (Django + MySQL)

A modern, responsive B2B seafood wholesale portal built for **Cape Kumari Marine** (Kanyakumari & coastal Tamil Nadu, India), featuring a mandatory Access Gate login page powered by **Django** and **MySQL** (via `PyMySQL`).

## Features
- **Access Gate (Django + MySQL Login):** Full Name, Company Name, and Company Email Address (no phone field), CSRF-protected API (`POST /api/auth/login/`), persisted in MySQL `trade_visitors` table with Django server sessions and logout (`POST /api/auth/logout/`).
- **Bulk Quote Inquiries:** Pre-filled with the logged-in visitor's session details and stored in MySQL `bulk_quote_requests` table (`POST /api/quotes/`) with auto-generated `CKM-YYYY-XXXX` reference IDs.
- **Product Catalog (Fresh & Frozen Only):** Live filter toggle (`All`, `Fresh Chilled`, `Frozen`), species search, explicit **Zero Live Fish Policy**, and direct `Request Bulk Quote` handoff.
- **Django Admin Panel (`/admin/`):** Search, filter, and manage logged-in trade visitors and bulk quote requests.

## Project Structure
```text
├── manage.py
├── requirements.txt
├── .env.example
├── capekumari/         # Django project settings, PyMySQL setup, URLs
├── portal/             # TradeVisitor & BulkQuoteRequest models, APIs, Admin
├── templates/
│   └── index.html
└── static/
    ├── css/styles.css
    ├── js/app.js
    └── assets/
```

## Setup Instructions (MySQL — Recommended)

### 1. Create the MySQL database
In MySQL Workbench / CLI:
```sql
CREATE DATABASE marineexport_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and update your MySQL credentials:
```powershell
Copy-Item .env.example .env
```
```env
DB_ENGINE=mysql
DB_NAME=marineexport_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306
```

### 3. Create virtual environment & install packages
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 4. Run migrations & create admin user
```powershell
python manage.py migrate
python manage.py createsuperuser
```

### 5. Start the Django server
```powershell
python manage.py runserver
```
Open `http://127.0.0.1:8000/` in your browser (and `http://127.0.0.1:8000/admin/` for Django Admin).

> **Local Testing Without MySQL:** Set `DB_ENGINE=sqlite` inside `.env` to test the Django app immediately with SQLite, then switch back to `DB_ENGINE=mysql` once MySQL Server is installed.

---

## API Endpoints
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/` | `GET` | Main portal & Access Gate (sets CSRF cookie) |
| `/api/auth/session/` | `GET` | Returns current authenticated visitor session |
| `/api/auth/login/` | `POST` | Validates & saves visitor in MySQL, starts Django session |
| `/api/auth/logout/` | `POST` | Flushes active Django session |
| `/api/quotes/` | `POST` | Validates & saves bulk quote inquiry in MySQL |
| `/admin/` | `GET` | Django Admin dashboard for visitors & quotes |
