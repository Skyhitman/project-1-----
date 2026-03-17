from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.db_models import Base, ECGRecord

SQLALCHEMY_DATABASE_URL = "sqlite:///./heart_attack.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

records = db.query(ECGRecord).order_by(ECGRecord.created_at.desc()).limit(10).all()
for r in records:
    print(f"ID: {r.id}, Name: {r.patient_name}, Score: {r.risk_score}, Level: {r.risk_level}, Date: {r.created_at}")
db.close()
