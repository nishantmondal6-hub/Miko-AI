import { useState, useEffect, useRef } from "react";
import MikoFace from "./components/MikoFace";
import "./App.css";

type MikoState = "idle" | "listening" | "thinking" | "speaking";
type MikoMood = "idle" | "happy" | "curious" | "sleepy" | "surprised";
type ChatResponse = {
  reply: string;

};



function App() {
  const [mikoState, setMikoState] = useState<MikoState>("idle");
  const [mikoMood] = useState<MikoMood>("idle");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<{ sender: "user" | "miko"; text: string }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  }, [messages]);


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
      const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

      const response = await fetch(`${API_URL.replace(/\/+$/, "")}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",

        },
        body: JSON.stringify({
          message: trimmedMessage,

        }),

      });

      if (!response.ok) {
        throw new Error("Failed to get response from Miko");

      }

      const data: ChatResponse = await response.json();

      console.log("Miko reply:", data.reply);
      console.log("Speech supported:", "speechSynthesis" in window);
      console.log("Speech speaking:", window.speechSynthesis.speaking);


      setMessages((prev) => [
        ...prev,
        { sender: "miko", text: data.reply },

      ]);

      const speechText = data.reply
      .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u{1F3FB}-\u{1F3FF}\u20E3]/gu, "")
      .replace(/\s{2,}/g, " ")
      .trim();

      const utterance = new SpeechSynthesisUtterance(speechText);

      const voices = window.speechSynthesis.getVoices();

      utterance.voice = voices.find(v => v.name === "Microsoft Zira - English (United States)") ?? null;
      



      utterance.rate = 1.08;
      utterance.pitch = 1.4;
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

      console.log("Attempting to start Miko speech...");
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
        <h1>✦ Miko AI</h1>
        <span className="online">
          <span className="online-dot" />
          Online
        </span>


      </header>

      <section className="welcome">
        <p className="eyebrow">YOUR PERSONAL AI COMPANION</p>
        <h2>Hey there! I'm Miko.</h2>
        <p>I'm here to make your day easier.</p>
        
      </section>
      <section className="robot-section">
        <MikoFace state={mikoState} mood={mikoMood} />

        <h2 className="robot-name">Miko</h2>

        <p className="robot-status">
          {mikoState === "idle" && "Ready to chat with you"}
          {mikoState === "listening" && "Miko is listening..."}
          {mikoState === "thinking" && "Miko is thinking..."}
          {mikoState === "speaking" && "Miko is speaking..." }

        </p>

        <div className="controls">
          <button 
          className="speak-button"
          onClick={() =>
            setMikoState(
              mikoState === "listening" ? "idle" : "listening"

            )
          }
          >
            <span className="button-icon">
              {mikoState === "listening" ?  "■" : "🎙"}
            </span>
            {mikoState === "listening" ? "Stop listening" :"Speak to Miko"}
          </button>
        </div>

        <div className="chat-panel">

          <div className="chat-header">
            <span className="chat-indicator"></span>
            MIKO COMMUNICATION INTERFACE
          </div>


          <div className="chat-messages">
            {messages.length === 0 ? (
              <p className="chat-placeholder">
                Your Conversation with Miko will appear here...
              </p>
            ) : (
              messages.map((msg, index) => (
                <div 
                className={msg.sender === "user" ? "user-messsage" : "miko-message"}
                key={index}
                >
                  <span>{msg.sender === "user" ? "YOU" : "MIKO"}</span>
                  <p>{msg.text}</p>
                  </div>
              ))
            )}
            <div ref={messagesEndRef} />
              </div>

              <form className="chat-input-area" onSubmit={handleSendMessage}>
                 <input
                 type="text"
                 value={message}
                 onChange={(e) => setMessage(e.target.value)}
                 placeholder="Type a message to Miko..."
                 />

                 <button type="submit" className="send-button">
                  ➤
                 </button>
              </form>
              
              </div>



        
      </section>
      <footer>
         Made with curiosity ✦
      </footer>
    </main>
  );
}

export default App;
