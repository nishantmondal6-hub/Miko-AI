import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from groq import Groq
from pydantic import BaseModel
import json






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

class CommandRequest(BaseModel):
    message: str

@app.post("/api/command")

def understand_command(request: CommandRequest):
            
            completion = client.chat.completions.create(
                model="openai/gpt-oss-20b",
                messages=[
                    {
                        "role": "system",
                        "content": """
                        You are Miko's multigunial command interpreter.

                        Understands Command in any Language.

                        Converts the user's message into one of these actions:
                        1. open_website
                        2. search_website
                        3. none

                        Return ONLY valid JSON in this exact format:

                        {
                            "action": "open_website",
                            "target": "youtube",
                            "query": "",
                            "reply": "Opening YouTube"
                        }

                        Rules:
                        - For opening a website, use action "open_website".
                        - For searching, use action "search_website".
                        - If the user is just chatting, use action "none".
                        - Understand different languages, scripts, and informal speech.json
                        - Never invent an unclear website or search query.
                        - If the intent is unclear, use action "none".
                        - Keep reply in the user's language.
                        - Never execute actions yourself.
                        """
                    },

                    {
                        "role": "user",
                        "content": request.message
                    }
                          ],
                          max_completion_tokens=300,


            )
            
            result = completion.choices[0].message.content

            try:
                command = json.loads(result)

            except (json.JSONDecodeError, TypeError):

                   return {
                          "action": "none",
                          "target": "",
                          "reply": "I couldn't understand that command."

                   }
            if command.get("action") not in ["open_website", "none"]:
                   command["action"] = "none"

            return command










