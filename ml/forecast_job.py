#!/usr/bin/env python3
"""
Rakta ML Forecast Job

Generates 7-day blood unit demand forecasts for each district using historical data.
Runs daily via cron or Celery Beat.

Input: Historical inventory snapshots and transfer data
Output: Forecast records in Postgres (app.models.entities.Forecast)
"""

import logging
from datetime import date, datetime, timedelta
from typing import Dict, List

import pandas as pd
import numpy as np
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker

# Add parent directory to path for imports
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).parent.parent / "api"))

from app.core.config import get_settings
from app.models.entities import Base, District, Forecast, BloodGroup, InventorySnapshot, Transfer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class BloodDemandForecaster:
    """Simple ML-based blood demand forecasting using historical patterns."""
    
    def __init__(self, db_session):
        self.db = db_session
        self.settings = get_settings()
        
    def fetch_historical_data(self, days_back: int = 90) -> pd.DataFrame:
        """Fetch historical inventory snapshots for the last N days."""
        cutoff_date = date.today() - timedelta(days=days_back)
        
        # Get inventory snapshots
        snapshots = self.db.execute(
            select(InventorySnapshot)
            .where(InventorySnapshot.snapshot_date >= cutoff_date)
            .order_by(InventorySnapshot.snapshot_date.desc())
        ).scalars().all()
        
        if not snapshots:
            logger.warning("No historical inventory data found")
            return pd.DataFrame()
        
        # Convert to DataFrame
        data = []
        for snap in snapshots:
            for blood_group in BloodGroup:
                units = self._get_units_for_blood_group(snap, blood_group)
                data.append({
                    'date': snap.snapshot_date,
                    'district_id': snap.hospital.district_id,
                    'blood_group': blood_group.value,
                    'units': units,
                    'hospital_id': snap.hospital_id
                })
        
        df = pd.DataFrame(data)
        if df.empty:
            logger.warning("No inventory data converted to DataFrame")
            return df
            
        # Aggregate by district and blood group
        df = df.groupby(['date', 'district_id', 'blood_group'])['units'].sum().reset_index()
        return df.sort_values('date')
    
    def _get_units_for_blood_group(self, snapshot: InventorySnapshot, blood_group: BloodGroup) -> int:
        """Helper to get units for a specific blood group from snapshot."""
        mapping = {
            BloodGroup.A_POS: snapshot.units_a_pos,
            BloodGroup.A_NEG: snapshot.units_a_neg,
            BloodGroup.B_POS: snapshot.units_b_pos,
            BloodGroup.B_NEG: snapshot.units_b_neg,
            BloodGroup.O_POS: snapshot.units_o_pos,
            BloodGroup.O_NEG: snapshot.units_o_neg,
            BloodGroup.AB_POS: snapshot.units_ab_pos,
            BloodGroup.AB_NEG: snapshot.units_ab_neg,
        }
        return mapping.get(blood_group, 0)
    
    def generate_forecasts(self, historical_df: pd.DataFrame) -> List[Dict]:
        """Generate 7-day forecasts using simple time series methods."""
        if historical_df.empty:
            return []
        
        forecasts = []
        today = date.today()
        
        # Get all districts
        districts = self.db.execute(select(District)).scalars().all()
        
        for district in districts:
            district_data = historical_df[historical_df['district_id'] == district.id]
            
            if district_data.empty:
                # Use fallback values if no historical data
                for blood_group in BloodGroup:
                    for days_ahead in range(1, 8):
                        forecast_date = today + timedelta(days=days_ahead)
                        forecasts.append({
                            'district_id': district.id,
                            'blood_group': blood_group,
                            'forecast_date': forecast_date,
                            'predicted_units': self._fallback_forecast(blood_group),
                            'method': 'fallback'
                        })
                continue
            
            # Generate forecasts for each blood group
            for blood_group in BloodGroup:
                bg_data = district_data[district_data['blood_group'] == blood_group.value]
                
                if len(bg_data) < 7:
                    # Not enough data, use fallback
                    predicted = self._fallback_forecast(blood_group)
                    method = 'fallback'
                else:
                    # Simple moving average with trend
                    predicted = self._simple_forecast(bg_data)
                    method = 'moving_average'
                
                # Create 7-day forecast
                for days_ahead in range(1, 8):
                    forecast_date = today + timedelta(days=days_ahead)
                    forecasts.append({
                        'district_id': district.id,
                        'blood_group': blood_group,
                        'forecast_date': forecast_date,
                        'predicted_units': predicted,
                        'method': method
                    })
        
        return forecasts
    
    def _simple_forecast(self, data: pd.DataFrame) -> int:
        """Simple moving average forecast with basic trend adjustment."""
        # Get last 14 days of data
        recent_data = data.tail(14)
        if len(recent_data) < 7:
            return self._fallback_forecast(data.iloc[0]['blood_group'])
        
        # Calculate moving average
        avg_units = recent_data['units'].mean()
        
        # Simple trend: if recent trend is decreasing, reduce forecast
        if len(recent_data) >= 7:
            recent_avg = recent_data.tail(7)['units'].mean()
            older_avg = recent_data.head(7)['units'].mean()
            
            if recent_avg < older_avg * 0.8:  # 20% decrease
                avg_units *= 0.9  # Reduce forecast by 10%
            elif recent_avg > older_avg * 1.2:  # 20% increase
                avg_units *= 1.1  # Increase forecast by 10%
        
        return max(0, int(avg_units))
    
    def _fallback_forecast(self, blood_group: BloodGroup) -> int:
        """Fallback forecast based on blood group typical demand."""
        # Base demand levels by blood group (can be refined with real data)
        base_demand = {
            BloodGroup.O_POS: 15,  # Universal donor, highest demand
            BloodGroup.O_NEG: 8,   # Universal negative donor
            BloodGroup.A_POS: 12,
            BloodGroup.A_NEG: 6,
            BloodGroup.B_POS: 10,
            BloodGroup.B_NEG: 5,
            BloodGroup.AB_POS: 7,
            BloodGroup.AB_NEG: 3,
        }
        return base_demand.get(blood_group, 10)
    
    def save_forecasts(self, forecasts: List[Dict]) -> int:
        """Save forecasts to database, replacing existing forecasts for same dates."""
        if not forecasts:
            logger.warning("No forecasts to save")
            return 0
        
        # Delete existing forecasts for the same dates
        forecast_dates = {f['forecast_date'] for f in forecasts}
        for forecast_date in forecast_dates:
            self.db.execute(
                select(Forecast).where(Forecast.forecast_date == forecast_date)
            ).scalars().delete()
        
        # Insert new forecasts
        saved_count = 0
        for forecast_data in forecasts:
            forecast = Forecast(
                district_id=forecast_data['district_id'],
                blood_group=forecast_data['blood_group'],
                forecast_date=forecast_data['forecast_date'],
                predicted_units=forecast_data['predicted_units'],
                generated_at=datetime.utcnow()
            )
            self.db.add(forecast)
            saved_count += 1
        
        self.db.commit()
        logger.info(f"Saved {saved_count} forecast records")
        return saved_count
    
    def run_forecast_job(self) -> Dict[str, int]:
        """Run the complete forecast job."""
        logger.info("Starting blood demand forecast job")
        
        # Fetch historical data
        historical_df = self.fetch_historical_data(days_back=90)
        
        # Generate forecasts
        forecasts = self.generate_forecasts(historical_df)
        
        # Save forecasts
        saved_count = self.save_forecasts(forecasts)
        
        result = {
            'historical_days': len(historical_df) if not historical_df.empty else 0,
            'forecasts_generated': len(forecasts),
            'forecasts_saved': saved_count
        }
        
        logger.info(f"Forecast job completed: {result}")
        return result


def main():
    """Main entry point for running the forecast job."""
    settings = get_settings()
    
    # Setup database connection
    engine = create_engine(settings.database_url)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    
    # Create tables if they don't exist
    Base.metadata.create_all(bind=engine)
    
    # Run forecast job
    db = SessionLocal()
    try:
        forecaster = BloodDemandForecaster(db)
        result = forecaster.run_forecast_job()
        print(f"Forecast job completed successfully: {result}")
    except Exception as e:
        logger.error(f"Forecast job failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
