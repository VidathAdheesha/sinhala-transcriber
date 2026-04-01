from fastapi import FastAPI, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from huggingface_hub import InferenceClient
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_methods=["POST"],
    allow_headers=["*"],
)

MODEL = "Lingalingeswaran/whisper-small-sinhala"


@app.post("/transcribe")
async def transcribe(file: UploadFile):
    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="No file uploaded")
    try:
        client = InferenceClient(token=os.environ["HF_TOKEN"])
        result = client.automatic_speech_recognition(audio_bytes, model=MODEL)
        return {"transcript": result["text"]}
    except KeyError:
        raise HTTPException(status_code=500, detail="HF_TOKEN env var not set")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok"}
