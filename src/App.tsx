import { useState } from "react";
import MikoFace from "./components/MikoFace";
import "./App.css";

type MikoState = "idle" | "listening" | "thinking" | "speaking";
type MikoMood = "idle" | "happy" | "curious" | "sleepy" | "surprised";

function App() {
  const [mikoState, setMikoState] = useState<MikoState>("idle");
  const [mikoMood] = useState<MikoMood>("idle");

  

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

        
      </section>
      <footer>
         Made with curiosity ✦
      </footer>
    </main>
  );
}

export default App;
