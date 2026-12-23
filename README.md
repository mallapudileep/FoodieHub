# FoodieHub: Online Food Ordering System

FoodieHub is a full-stack, responsive online food ordering platform built with **Django 5**, **Django REST Framework**, and **React (Vite)**. The architecture prioritizes a secure checkout and payment workflow with server-side price recalculation, atomic transactions, session-based cart isolation, and a custom HMAC-SHA256 mock payment gateway.

---

## Technical Stack Overview

- **Backend:** Python 3.10+, Django 5, Django REST Framework, ModelForms/serializers, Pillow, Django Email Framework.
- **Database:** MySQL 8 with `mysqlclient` (supports SQLite fallback if MySQL is not configured).
- **Frontend:** React 18, Vite, React Router v6, HTML5 Constraint Validation API, Bootstrap 5.
- **Payments:** Custom built-in mock payment gateway with HMAC-SHA256 signature verification (No third-party SDK dependencies).

---

## 1. System Requirements & Prerequisites

Ensure the following tools are installed on your machine:
- **Python**: 3.10 or higher
- **Node.js**: 18.0.0 or higher
- **npm**: 9.0.0 or higher
- **MySQL Server**: 8.0 or higher running locally (Optional: backend automatically falls back to SQLite if `DB_NAME` is omitted from `.env`).

---

## 2. Database Initialization (MySQL 8)

Open your MySQL client or terminal:

```sql
CREATE DATABASE foodiehub_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;