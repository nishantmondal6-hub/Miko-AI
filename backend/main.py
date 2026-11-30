import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from groq import Groq
from pydantic import BaseModel





app = FastAPI(title="Miko AI Backend")

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)



app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://miko-ai-ivory.vercel.app",
        ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Miko AI Backend is running!",
        "status": "online"

    }

class ChatRequest(BaseModel):
    message: str


@app.post("/api/chat")

def chat(request: ChatRequest):
    completion = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are Miko, a friendly and helpful AI companion"
                    "Be conversational, clear, and concise"

                )
            },

            {
                "role": "user",
                "content": request.message

            }
        ],
        max_completion_tokens=500,

    )

    reply = completion.choices[0].message.content

    return {"reply": reply}









