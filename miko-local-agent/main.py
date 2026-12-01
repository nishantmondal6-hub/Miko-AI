from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from urllib.parse import quote_plus
import webbrowser


app = FastAPI(title="Miko local agent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "status": "online",
        "message": "Miko loacal agent is running!"

    }

@app.post("/open-youtube")
def open_youtube():
    webbrowser.open("https://www.youtube.com")

    return {
        "status": "success",
        "message": "Opening Youtube!"
    }

@app.post("/search-youtube")
def search_youtube(query: str):
    search_url = (
        "https://www.youtube.com/results?search_query="
        + quote_plus(query)

    )

    webbrowser.open(search_url)

    return {
        "status": "success",
        "message": f"Searching Youtube for: {query}"
    }