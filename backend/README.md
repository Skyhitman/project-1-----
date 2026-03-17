# Heart Attack Risk Prediction Backend

A FastAPI-based backend for ECG analysis and heart attack risk prediction using deep learning.

## Project Structure

```
heart-attack-backend/
├── app/
│   ├── main.py                # FastAPI entry point
│   ├── config.py              # Configuration management
│   ├── routes/                # API endpoints
│   │   ├── upload.py          # ECG file upload
│   │   ├── predict.py         # Risk prediction
│   │   └── alert.py           # SMS alerts via Twilio
│   ├── services/              # Business logic
│   │   ├── ecg_processor.py   # ECG preprocessing
│   │   ├── model_loader.py    # ML model loading
│   │   ├── risk_score.py      # Risk calculation
│   │   └── sms_service.py     # Twilio integration
│   ├── models/                # Pre-trained models
│   │   └── ecg_model.h5       # CNN model
│   ├── utils/                 # Helper functions
│   │   ├── file_handler.py    # File management
│   │   └── logger.py          # Logging setup
│   └── schemas/               # API response models
│       └── response.py        # Pydantic schemas
├── uploads/                   # Temporary ECG file storage
├── requirements.txt           # Python dependencies
├── .env                       # Environment variables
└── README.md                  # Documentation
```

## Features

- **ECG Upload**: Support for CSV and image formats (PNG, JPG)
- **Risk Prediction**: CNN-based heart attack risk assessment
- **SMS Alerts**: Automated Twilio alerts for high-risk cases
- **CORS Support**: Cross-origin requests enabled
- **Error Handling**: Comprehensive error management

## Installation

1. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/Scripts/activate  # Windows
   # or
   source venv/bin/activate      # Linux/Mac
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Configure environment variables in `.env`:
   ```
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

## Running the Server

```bash
python -m app.main
```

The API will be available at `http://localhost:8000`

### API Documentation

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

### Upload ECG
```
POST /api/upload/ecg
```
Upload ECG file (CSV or image format)

### Predict Risk
```
POST /api/predict/risk
```
Run prediction on uploaded ECG file

### Send Alert
```
POST /api/alert/send-sms
```
Send SMS alert for high-risk patients

## Configuration

All configuration is managed through `app/config.py` and `.env` file:
- Model path
- Upload directory and size limits
- Twilio credentials
- API settings

## Dependencies

- **FastAPI**: Modern async web framework
- **TensorFlow/Keras**: Deep learning
- **Twilio**: SMS service
- **Pydantic**: Data validation
- **Pillow**: Image processing

## License

MIT License
