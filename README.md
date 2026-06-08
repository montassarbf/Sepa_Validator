# SEPA Validator

A web application for validating SEPA XML files (SCT credit transfers and SDD direct debits) against ISO 20022 XSD schemas. Built with Django REST Framework and React.

## Features

- Upload SEPA XML files (pain.001.001.03/09 for credit transfers, pain.008.001.02/08 for direct debits)
- Validate XML structure against official XSD schemas
- Validate IBAN, BIC, amounts, dates, and reference fields
- Paste raw XML for validation
- View validation history with detailed error reports
- Dashboard with statistics and charts
- User authentication (email/password and Google OAuth)
- User profile with avatar and biography

## Tech Stack

| Layer    | Technology                         |
| -------- | ---------------------------------- |
| Backend  | Django 4.2 + Django REST Framework |
| Frontend | React 19 + React Router 7          |
| Auth     | JWT (SimpleJWT) + Google OAuth     |
| Schema   | lxml + xmlschema                   |
| Styling  | Tailwind CSS + Bootstrap 4         |

## Project Structure

```
sepa-validator/
├── backend/
│   ├── accounts/          # User auth app (register, login, profile, Google OAuth)
│   ├── sepa_backend/      # Django project settings
│   ├── validator/         # Core validation app
│   │   ├── schemas/       # XSD schema files
│   │   ├── validators.py  # XML validation logic
│   │   └── views.py       # Upload, history, stats APIs
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.js         # Routes & layout
│   │   ├── Login.js       # Login page
│   │   ├── Register.js    # Registration page
│   │   ├── Upload.js      # File upload & validation
│   │   ├── History.js     # Validation history
│   │   ├── Stats.js       # Dashboard & charts
│   │   ├── Amount.js      # Amount details
│   │   ├── Profile.js     # User profile
│   │   ├── Settings.js    # User settings
│   │   └── Navbar.js      # Navigation bar
│   ├── package.json
│   └── tailwind.config.js
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Environment variables
copy .env.example .env
# Edit .env with your settings (see Configuration section)

# Run migrations
python manage.py migrate

# Start server
python manage.py runserver
```

The backend runs at `http://localhost:8000`.

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Environment variables
copy .env.example .env
# Edit .env if your backend runs on a different URL

# Start dev server
npm start
```

The frontend runs at `http://localhost:3000`.

## Configuration

### Environment Variables (backend/.env)

| Variable            | Description                  | Default          |
| ------------------- | ---------------------------- | ---------------- |
| `DJANGO_SECRET_KEY` | Django secret key            | *(set in code)*  |
| `DJANGO_DEBUG`      | Debug mode                   | `True`           |
| `DJANGO_ALLOWED_HOSTS` | Allowed hosts             | `localhost,127.0.0.1` |
| `GOOGLE_CLIENT_ID`  | Google OAuth client ID       | *(required for Google login)* |

### Environment Variables (frontend/.env)

| Variable                  | Description          | Default                |
| ------------------------- | -------------------- | ---------------------- |
| `REACT_APP_API_URL`       | Backend API URL      | `http://localhost:8000` |
| `REACT_APP_GOOGLE_CLIENT_ID` | Google OAuth client ID | *(required for Google login)* |

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project and configure the OAuth consent screen
3. Create OAuth 2.0 credentials (Web application)
4. Add `http://localhost:3000` to Authorized JavaScript origins
5. Copy the Client ID to both `backend/.env` (`GOOGLE_CLIENT_ID`) and `frontend/.env` (`REACT_APP_GOOGLE_CLIENT_ID`)

## API Endpoints

| Endpoint               | Method | Auth     | Description              |
| ---------------------- | ------ | -------- | ------------------------ |
| `/api/auth/register/`  | POST   | No       | Register a new user      |
| `/api/auth/login/`     | POST   | No       | Login (returns JWT)      |
| `/api/auth/google/`    | POST   | No       | Google OAuth login       |
| `/api/auth/profile/`   | GET/PUT| Yes      | View/update profile      |
| `/api/auth/logout/`    | POST   | Yes      | Logout (blacklist token) |
| `/api/auth/token/refresh/` | POST | No    | Refresh JWT token        |
| `/api/upload/`         | POST   | Yes      | Upload SEPA XML file     |
| `/api/history/`        | GET    | Yes      | List validation history  |
| `/api/stats/`          | GET    | Yes      | Get validation statistics |
| `/api/amounts/`        | GET    | Yes      | Get amount details       |

## License

MIT
