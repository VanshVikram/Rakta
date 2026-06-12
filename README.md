# Rakta 🩸

A comprehensive blood bank management system connecting hospitals, donors, and emergency medical services across India.

## 🚀 Features

### 🏥 Hospital Management
- Real-time blood inventory tracking
- Multi-hospital dashboard with district-wise organization
- CSV-based inventory uploads (8 blood groups per hospital)
- Emergency blood transfer requests

### 🤝 Smart Donor Matching
- AI-powered donor recommendations based on:
  - Blood group compatibility
  - Geographic proximity (same-district priority)
  - Emergency status escalation
- Google Maps integration for ETA calculations
- Cached distance data for performance

### 📊 Analytics & Forecasting
- 7-day demand forecasting using ML models
- Historical inventory trend analysis
- District-level blood shortage alerts
- Interactive charts and visualizations

### 🔄 Transfer Management
- End-to-end transfer lifecycle tracking
- Status updates: Requested → Accepted → Dispatched → Received → Closed
- Real-time notifications and updates

### 🛡️ Enterprise Features
- Sentry error monitoring (frontend + backend)
- Production-ready caching layer
- API rate limiting and security
- GDPR-compliant data handling

## 🏗️ Architecture

### Frontend (Next.js 15)
- **Tech Stack**: TypeScript, Tailwind CSS, shadcn/ui
- **Animations**: Framer Motion, Lottie, Spline 3D
- **Charts**: Recharts for data visualization
- **State Management**: TanStack Query
- **Authentication**: Clerk integration ready

### Backend (FastAPI)
- **Tech Stack**: Python, SQLAlchemy, Pydantic
- **Database**: PostgreSQL with Alembic migrations
- **Caching**: Redis-ready distance matrix cache
- **ML Jobs**: Pandas/Numpy forecasting pipeline
- **Monitoring**: Sentry integration

### Infrastructure
- **Deployment**: Vercel (frontend) + Render/Fly (backend)
- **Database**: Supabase/Neon PostgreSQL
- **Monitoring**: Sentry error tracking
- **Maps**: Google Distance Matrix API

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.14+
- PostgreSQL 14+

### Installation

1. **Clone Repository**
   ```bash
   git clone https://github.com/your-org/rakta.git
   cd rakta
   ```

2. **Frontend Setup**
   ```bash
   cd web
   npm install
   cp .env.example .env.local
   npm run dev
   # Visit http://localhost:3000
   ```

3. **Backend Setup**
   ```bash
   cd api
   pip install -r requirements.txt
   cp .env.example .env
   # Configure DATABASE_URL in .env
   uvicorn app.main:app --reload
   # Visit http://localhost:8000/docs
   ```

4. **Database Setup**
   ```bash
   cd api
   alembic upgrade head
   # Seed data with provided scripts
   ```

5. **ML Forecast Job**
   ```bash
   cd ml
   pip install -r requirements.txt
   python run_forecast.py
   ```

## 📁 Project Structure

```
rakta/
├── web/                 # Next.js frontend
│   ├── app/            # App router pages
│   ├── components/     # Reusable UI components
│   ├── lib/           # Utilities and API client
│   └── public/        # Static assets
├── api/                # FastAPI backend
│   ├── app/
│   │   ├── api/       # API routes
│   │   ├── core/      # Configuration
│   │   ├── db/        # Database setup
│   │   ├── models/    # SQLAlchemy models
│   │   └── services/  # Business logic
│   └── alembic/       # Database migrations
├── ml/                 # ML forecast jobs
│   ├── forecast_job.py
│   ├── run_forecast.py
│   └── requirements.txt
└── docs/               # Documentation
```

## 🔧 Configuration

### Environment Variables

**Backend (api/.env)**
```bash
DATABASE_URL=postgresql://user:pass@localhost:5432/rakta
GOOGLE_DISTANCE_MATRIX_API_KEY=your_api_key
SENTRY_DSN=your_sentry_dsn
CORS_ORIGINS=http://localhost:3000
```

**Frontend (web/.env.local)**
```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_SENTRY_DSN=your_frontend_sentry_dsn
```

## 📊 API Documentation

### Core Endpoints

- `GET /health` - Health check
- `GET /hospitals` - List hospitals
- `GET /inventory/latest?hospital_id={id}` - Latest inventory
- `GET /recommendations` - Smart donor matching
- `POST /transfers` - Create transfer request
- `PATCH /transfers/{id}/status` - Update transfer status
- `GET /maps/eta` - Calculate distance/ETA
- `GET /forecasts` - ML demand forecasts

### API Documentation
Visit `http://localhost:8000/docs` for interactive Swagger docs.

## 🧪 Testing

```bash
# Frontend
cd web
npm run build
npm run test

# Backend
cd api
python -m pytest
```

## 🚀 Deployment

See [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) for complete deployment instructions.

### Production URLs
- Frontend: https://rakta.app
- Backend API: https://api.rakta.app
- Dashboard: https://rakta.app/app
- API Docs: https://api.rakta.app/docs

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- CDSIMER for medical guidance and requirements
- Google Maps Platform for distance calculations
- Sentry for error monitoring
- Open source community for the amazing tools

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Email: support@rakta.app
- Documentation: [docs.rakta.app](https://docs.rakta.app)

---

**Built with ❤️ for saving lives across India**
