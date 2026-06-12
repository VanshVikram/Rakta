# Rakta Deployment Checklist

## Environment Variables Setup

### Backend (api/.env)
```bash
# Database
DATABASE_URL=postgresql://user:password@host:5432/rakta

# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
CORS_ORIGINS=https://yourdomain.com,https://app.yourdomain.com

# Google Maps API
GOOGLE_DISTANCE_MATRIX_API_KEY=your_google_api_key

# Sentry (optional but recommended)
SENTRY_DSN=your_sentry_dsn
ENVIRONMENT=production
```

### Frontend (web/.env.local)
```bash
# API Connection
NEXT_PUBLIC_API_BASE_URL=https://api.yourdomain.com

# Sentry
NEXT_PUBLIC_SENTRY_DSN=your_frontend_sentry_dsn
NEXT_PUBLIC_ENVIRONMENT=production
```

## Database Setup

1. **Create PostgreSQL Database**
   ```sql
   CREATE DATABASE rakta;
   CREATE USER rakta_user WITH PASSWORD 'secure_password';
   GRANT ALL PRIVILEGES ON DATABASE rakta TO rakta_user;
   ```

2. **Run Migrations**
   ```bash
   cd api
   alembic upgrade head
   ```

3. **Seed Initial Data**
   - Districts
   - Hospitals with coordinates
   - Initial inventory snapshots

## Deployment Options

### Backend (Render.com)
1. Connect GitHub repository
2. Set environment variables
3. Choose Python 3.14 runtime
4. Set build command: `pip install -r requirements.txt`
5. Set start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

### Frontend (Vercel)
1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically on push to main

### Database (Supabase/Neon)
1. Create new PostgreSQL project
2. Get connection string
3. Update DATABASE_URL in backend env

## Post-Deployment Setup

### Cron Job for ML Forecasts
```bash
# Run daily at 2 AM
0 2 * * * cd /path/to/ml && python run_forecast.py
```

### Monitoring
1. Check Sentry dashboards for errors
2. Monitor API health: `GET /health`
3. Check cache stats: `GET /maps/cache/stats`

## Security Checklist
- [ ] API keys are in environment variables (not code)
- [ ] Database connection uses SSL
- [ ] CORS origins are properly configured
- [ ] Sentry is capturing errors
- [ ] Rate limiting is considered for production

## Performance Checklist
- [ ] Distance cache is working (check /maps/cache/stats)
- [ ] Database indexes are created
- [ ] ML job runs successfully
- [ ] Frontend build is optimized

## Testing Checklist
- [ ] All API endpoints respond correctly
- [ ] Frontend loads without errors
- [ ] Transfer status updates work
- [ ] Recommendations return results
- [ ] Maps ETA caching functions
- [ ] ML forecast generates data

## Rollback Plan
1. Keep previous deployment available
2. Database backups before migrations
3. Monitor error rates post-deployment
4. Quick rollback if issues detected

## Production URLs Example
- Frontend: https://rakta.app
- Backend API: https://api.rakta.app
- Dashboard: https://rakta.app/app
- Health Check: https://api.rakta.app/health
