from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(
    title="Graduation Project AI Service",
    description="AI-powered source code review API",
    version="1.0.0"
)


class ReviewRequest(BaseModel):
    old_code: str
    new_code: str
    language: str


@app.get("/")
def home():
    return {
        "message": "AI Service is running successfully"
    }


@app.post("/review")
def review_code(data: ReviewRequest):
    return {
        "status": "success",
        "language": data.language,
"issues": []
 

    }