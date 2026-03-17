from pydantic import BaseModel
from typing import Optional

class DiabetesInput(BaseModel):
    diabetic: Optional[bool] = False
    hba1c: Optional[float] = None
    fasting_glucose: Optional[float] = None

