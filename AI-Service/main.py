from fastapi import FastAPI
from pydantic import BaseModel, Field
from typing import List


app = FastAPI(
    title="Graduation Project AI Service",
    description="AI-powered source code review API",
    version="1.0.0"
)


class ReviewRequest(BaseModel):
    old_code: str = Field(..., min_length=1)
    new_code: str = Field(..., min_length=1)
    language: str = Field(..., min_length=1)


class Issue(BaseModel):
    category: str
    issue: str
    explanation: str
    recommendation: str
    fixed_code: str


class ReviewResponse(BaseModel):
    status: str
    language: str
    issues: List[Issue]


@app.get("/")
def home():
    return {
        "message": "AI Service is running successfully"
    }

@app.post("/review", response_model=ReviewResponse)
def review_code(data: ReviewRequest):
    # Model integration will be added here.

    return {
        "status": "success",
        "language": data.language,
        "issues": []
    }