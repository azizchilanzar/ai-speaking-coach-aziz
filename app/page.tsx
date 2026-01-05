"use client";
import { useState, useRef } from "react";

export default function Home() {
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState("Click and speak");
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<BlobPart[]>([]);

  async function startRecording() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder.current = new MediaRecorder(stream);
    audioChunks.current = [];

    mediaRecorder.current.ondataavailable = (event) => {
      audioChunks.current.push(event.data);
    };

    mediaRecorder.current.onstop = async () => {
      const audioBlob = new Blob(audioChunks.current, { type: "audio/webm" });
      const formData = new FormData();
      formData.append("file", audioBlob);

      setStatus("Thinking...");

      const res = await fetch("/api/speech", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      const audio = new Audio("data:audio/mp3;base64," + data.audio);
      audio.play();
      setStatus("Your turn");
    };

    mediaRecorder.current.start();
    setRecording(true);
    setStatus("Listening...");
  }

  function stopRecording() {
    mediaRecorder.current?.stop();
    setRecording(false);
  }

  return (
    <main style={{ height: "100vh", display: "grid", placeItems: "center" }}>
      <div style={{ textAlign: "center" }}>
        <h1>🎤 AI Speaking Coach</h1>
        <button onClick={recording ? stopRecording : startRecording}>
          {recording ? "Stop" : "Speak"}
        </button>
        <p>{status}</p>
      </div>
    </main>
  );
}
