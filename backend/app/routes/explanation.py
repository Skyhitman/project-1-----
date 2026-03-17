from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.gemini_service import generate_explanation

router = APIRouter(prefix="/explanation", tags=["Explanation"])

class ExplanationRequest(BaseModel):
    metric_type: str
    data: dict

@router.post("/generate")
async def get_explanation(request: ExplanationRequest):
    explanation = await generate_explanation(request.metric_type, request.data)
    return {"explanation": explanation}
