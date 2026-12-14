import { useState, useEffect, useRef } from "react";
import { franc } from "franc-min";
import MikoFace from "./components/MikoFace";
import "./App.css";


import { openWebsite } from "./services/computerControl";





type MikoState = "idle" | "listening" | "thinking" | "speaking";
type MikoMood = "idle" | "happy" | "curious" | "sleepy" | "surprised";

type ChatResponse = {
  reply: string;

};

type SpeechRecognitionEvent = {
  results: ArrayLike<ArrayLike<SpeechRecognitionResult>>;

};

type MikoSpeechAlternate = {
  transcript: string;

};

type MikoSpeechResult = ArrayLike<MikoSpeechAlternate>;

type MikoSpeechEvent = {
  results: ArrayLike<MikoSpeechResult>;
};


type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: MikoSpeechEvent) => void) | null;
  onerror: ((event: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;

};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;

};

const languageMap: Record<string, string> = {
  eng: "en-US",
  deu: "de-DE",
  spa: "es-ES",
  fra: "fr-FR",
  hin: "hi-IN",
  ind: "id-ID",
  ita: "it-IT",
  jpn: "ja-JP",
  kor: "ko-KR",
  nld: "nl-NL",
  pol: "pl-PL",
  por: "pt-BR",
  rus: "ru-RU",
  cmn: "zh-CN",
  yue: "zh-HK",
};




function App() {
  const [mikoState, setMikoState] = useState<MikoState>("idle");
  const [mikoMood] = useState<MikoMood>("idle");
  const [message, setMessage] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const [messages, setMessages] = useState<{ sender: "user" | "miko"; text: string }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  }, [messages]);

  const toggleListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const speechWindow = window as SpeechRecognitionWindow;
    const SpeechRecognitionAPI = 
      speechWindow.SpeechRecognition ||
      speechWindow.webkitSpeechRecognition;

      if (!SpeechRecognitionAPI) {
        alert("Speech recognition is not supported in this browser. Please use Chrome.");
        return;
      }

      const recognition = new SpeechRecognitionAPI();

      recognition.lang = "en-IN";

      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setMessage(transcript);

      };
      recognition.onerror = (event) => {
        console.error("Microphone error:", event);
        setMikoState("idle");
        recognitionRef.current = null;

      };

      recognition.onend = () => {
        setMikoState("idle");
        recognitionRef.current = null;

      };

      recognitionRef.current = recognition;
      setMikoState("listening");

      try {
        recognition.start();

      } catch (error) {
        console.error("Could not start microphone:", error);
        recognitionRef.current = null;
        setMikoState("idle");

      }
    };



 const handleSendMessage = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault();

  const trimmedMessage = message.trim();

  if (!trimmedMessage) return;

  setMessages((prev) => [
    ...prev,
    { sender: "user", text: trimmedMessage },
  ]);

  setMessage("");
  setMikoState("thinking");

  try {
    const API_URL =
      import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

    // STEP 1: Ask the multilingual command interpreter
    const commandResponse = await fetch(
      `${API_URL.replace(/\/+$/, "")}/api/command`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmedMessage,
        }),
      }
    );

    if (!commandResponse.ok) {
      throw new Error("Failed to understand the command");
    }

    const command = await commandResponse.json();

    console.log("MIKO COMMAND:", command);

    // STEP 2: Handle website-opening commands
    if (command.action === "open_website") {
      const target = String(command.target || "")
        .trim()
        .toLowerCase();

      const knownSites: Record<string, string> = {
        youtube: "https://www.youtube.com",
        yt: "https://www.youtube.com",
        google: "https://www.google.com",
        github: "https://github.com",
        gmail: "https://mail.google.com",
        instagram: "https://www.instagram.com",
        facebook: "https://www.facebook.com",
        wikipedia: "https://www.wikipedia.org",
      };

      let websiteUrl = knownSites[target];

      if (!websiteUrl) {
        const cleanTarget = target.replace(/^https?:\/\//i, "");

        if (
          !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleanTarget)
        ) {
          throw new Error("Miko returned an invalid website");
        }

        websiteUrl = `https://${cleanTarget}`;
      }

      // Open website on the user's computer
      await openWebsite(websiteUrl);

      const localReply =
        command.reply || `Opening ${target}.`;

      setMessages((prev) => [
        ...prev,
        { sender: "miko", text: localReply },
      ]);

      if (!isMuted) {
        const utterance = new SpeechSynthesisUtterance(localReply);

        const detectedLanguage = franc(localReply);
        const targetLanguage =
          languageMap[detectedLanguage] ?? "en-US";

        utterance.lang = targetLanguage;

        utterance.onend = () => setMikoState("idle");
        utterance.onerror = () => setMikoState("idle");

        window.speechSynthesis.cancel();
        setMikoState("speaking");
        window.speechSynthesis.speak(utterance);
      } else {
        setMikoState("idle");
      }

      return;
    }

    // STEP 3: If it isn't a command, use normal Miko chat
    const response = await fetch(
      `${API_URL.replace(/\/+$/, "")}/api/chat`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmedMessage,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to get response from Miko");
    }

    const data: ChatResponse = await response.json();

    console.log("Miko reply:", data.reply);

    setMessages((prev) => [
      ...prev,
      { sender: "miko", text: data.reply },
    ]);

    if (isMuted) {
      setMikoState("idle");
      return;
    }

    // STEP 4: Existing speech functionality
    const speechText = data.reply
      .replace(
        /[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u{1F3FB}-\u{1F3FF}\u20E3]/gu,
        ""
      )
      .replace(/\s{2,}/g, " ")
      .trim();

    const utterance = new SpeechSynthesisUtterance(speechText);

    let voices = window.speechSynthesis.getVoices();

    if (voices.length === 0) {
      voices = await new Promise<SpeechSynthesisVoice[]>(
        (resolve) => {
          window.speechSynthesis.onvoiceschanged = () => {
            resolve(window.speechSynthesis.getVoices());
          };
        }
      );
    }

    const detectedLanguage = franc(data.reply);
    const targetLanguage =
      languageMap[detectedLanguage] ?? "en-US";

    const matchingVoice =
      voices.find((v) =>
        v.lang.toLowerCase().startsWith(targetLanguage.slice(0, 2).toLowerCase())
      ) ??
      voices[0] ??
      null;

    utterance.voice = matchingVoice;
    utterance.lang = matchingVoice?.lang ?? targetLanguage;

    utterance.rate = 0.9;
    utterance.pitch = 1.7;
    utterance.volume = 1;

    utterance.onstart = () => {
      console.log("MIKO SPEECH STARTED");
    };

    utterance.onend = () => {
      console.log("MIKO SPEECH ENDED");
      setMikoState("idle");
    };

    utterance.onerror = (event) => {
      console.error("MIKO SPEECH ERROR:", event.error);
      setMikoState("idle");
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    setMikoState("speaking");
    window.speechSynthesis.speak(utterance);

  } catch (error) {
    console.error("Chat error:", error);

    setMessages((prev) => [
      ...prev,
      {
        sender: "miko",
        text: "Oops! I couldn't connect to my brain. Please try again.",
      },
    ]);

    setMikoState("idle");
  }
};

  

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand" aria-label="Miko AI">
          <span className="brand-mark" aria-hidden="true"><span /><span /></span>
          <div>
            <span className="brand-name">miko</span>
            <span className="brand-tag">AI companion</span>
          </div>
        </div>
        <div className="topbar-actions">
          <span className="session-status"><i /> Live session</span>
          <button
            className="icon-button"
            type="button"
            aria-label="Clear conversation"
            title="Clear conversation"
            onClick={() => setMessages([])}
          >
            <span aria-hidden="true">↺</span>
          </button>
        </div>
      </header>

      <section className="workspace-grid" aria-label="Chat with Miko">
        <aside className="companion-card">
          <div className="companion-heading">
            <div>
              <p>YOUR COMPANION</p>
              <h1>Miko</h1>
            </div>
            <span className="state-pill" aria-live="polite"><i />{mikoState === "idle" ? "Ready" : mikoState}</span>
          </div>

          <div className="companion-orbit" aria-label="Miko is animated">
            <span className="orbit orbit-one" />
            <span className="orbit orbit-two" />
            <MikoFace state={mikoState} mood={mikoMood} />
          </div>

          <p className="robot-status" aria-live="polite">
            {mikoState === "idle" && "Here whenever you need me"}
            {mikoState === "listening" && "I’m listening closely"}
            {mikoState === "thinking" && "Putting a thought together"}
            {mikoState === "speaking" && "Sharing an answer"}
          </p>

          <div className="controls">
            <button
              className={`speak-button${mikoState === "listening" ? " is-listening" : ""}`}
              onClick={toggleListening}
              type="button"
              aria-pressed={mikoState === "listening"}
            >
              <span className="button-icon" aria-hidden="true">{mikoState === "listening" ? "■" : "◉"}</span>
              {mikoState === "listening" ? "Stop listening" : "Talk to Miko"}
            </button>
            <button
              className={`mute-button${isMuted ? " is-muted" : ""}`}
              onClick={() => {
                if (!isMuted) {
                  window.speechSynthesis.cancel();
                  if (mikoState === "speaking") setMikoState("idle");
                }
                setIsMuted(!isMuted);
              }}
              type="button"
              aria-pressed={isMuted}
              aria-label={isMuted ? "Turn sound on" : "Turn sound off"}
            >
              <span aria-hidden="true">{isMuted ? "×" : "♪"}</span>
            </button>
          </div>
        </aside>

        <section className="chat-panel" aria-label="Conversation">
          <header className="chat-header">
            <div>
              <p>CONVERSATION</p>
              <h2>{messages.length === 0 ? "New chat" : "Chat with Miko"}</h2>
            </div>
            <span className="chat-header-status"><i /> Online</span>
          </header>

          <div className={`chat-messages${messages.length === 0 ? " is-empty" : ""}`} aria-live="polite">
            {messages.length === 0 ? (
              <div className="empty-state">
                <span className="empty-index">01</span>
                <p className="empty-kicker">START A CONVERSATION</p>
                <h3>What would you like to explore?</h3>
                <p className="empty-copy">Ask for a plan, turn an idea into words, or open something on the web.</p>
                <div className="suggestion-list" aria-label="Conversation starters">
                  {[
                    ["Plan", "Plan my day"],
                    ["Write", "Draft a quick message"],
                    ["Explore", "Find something online"],
                  ].map(([label, suggestion]) => (
                    <button className="suggestion-chip" key={suggestion} onClick={() => setMessage(suggestion)} type="button">
                      <span className="suggestion-label">{label}</span>
                      <span className="suggestion-text">{suggestion}</span>
                      <span className="suggestion-arrow" aria-hidden="true">↗</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, index) => (
                <div className={`message ${msg.sender === "user" ? "user-message" : "miko-message"}`} key={index}>
                  <span className="message-author">{msg.sender === "user" ? "YOU" : "MIKO"}</span>
                  <p>{msg.text}</p>
                </div>
              ))
            )}
            {mikoState === "thinking" && (
              <div className="thinking-indicator" role="status"><span /><span /><span /> Miko is thinking</div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="composer-wrap">
            <form className="chat-input-area" onSubmit={handleSendMessage}>
              <button
                className={`composer-mic${mikoState === "listening" ? " is-listening" : ""}`}
                onClick={toggleListening}
                type="button"
                aria-label={mikoState === "listening" ? "Stop voice input" : "Start voice input"}
              >
                {mikoState === "listening" ? "■" : "◉"}
              </button>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a message..."
                aria-label="Message Miko"
              />
              <button type="submit" className="send-button" disabled={!message.trim() || mikoState === "thinking"} aria-label="Send message">
                <span aria-hidden="true">↑</span>
              </button>
            </form>
            <p className="chat-hint">Miko can make mistakes — verify important information.</p>
          </div>
        </section>
      </section>
    </main>
  );
}

export default App;
