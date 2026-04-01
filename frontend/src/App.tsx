import { useState, useCallback } from "react";
import axios from "axios";

type Status = "idle" | "processing" | "done" | "error";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function App() {
  const [status, setStatus] = useState<Status>("idle");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    setStatus("processing");
    setTranscript("");
    setError("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post<{ transcript: string }>(
        `${API_URL}/transcribe`,
        formData
      );
      setTranscript(res.data.transcript);
      setStatus("done");
    } catch (err: unknown) {
      const message =
        axios.isAxiosError(err)
          ? err.response?.data?.error ?? "Something went wrong."
          : "Something went wrong.";
      setError(message);
      setStatus("error");
    }
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>සිංහල Transcriber</h1>
        <p style={styles.subtitle}>
          Upload a Sinhala audio file to get a transcript
        </p>

        <div
          style={{ ...styles.dropzone, ...(dragging ? styles.dropzoneDragging : {}) }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => document.getElementById("fileInput")?.click()}
        >
          <input
            id="fileInput"
            type="file"
            accept="audio/*"
            style={{ display: "none" }}
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <span style={{ fontSize: 40 }}>🎙️</span>
          <p>Drag &amp; drop audio here, or click to select</p>
          <p style={{ fontSize: 13, color: "#a0aec0" }}>
            MP3, WAV, M4A, FLAC, OGG
          </p>
        </div>

        {status === "processing" && (
          <div style={styles.status}>
            ⏳ Transcribing... this may take a minute
          </div>
        )}

        {status === "error" && (
          <div style={{ ...styles.status, color: "#e53e3e" }}>❌ {error}</div>
        )}

        {status === "done" && (
          <div style={styles.outputBox}>
            <div style={styles.outputHeader}>
              <span>Transcript</span>
              <button
                style={styles.copyBtn}
                onClick={() => navigator.clipboard.writeText(transcript)}
              >
                Copy
              </button>
            </div>
            <p style={styles.transcriptText}>{transcript}</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f7f8fc",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "sans-serif",
  },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: 40,
    maxWidth: 560,
    width: "100%",
    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
  },
  title: {
    fontSize: 28,
    fontWeight: 700,
    marginBottom: 4,
    color: "#1a202c",
  },
  subtitle: {
    color: "#718096",
    marginBottom: 28,
  },
  dropzone: {
    border: "2px dashed #cbd5e0",
    borderRadius: 12,
    padding: "36px 24px",
    textAlign: "center",
    cursor: "pointer",
    color: "#4a5568",
    transition: "all 0.2s",
  },
  dropzoneDragging: {
    borderColor: "#667eea",
    background: "#ebf4ff",
  },
  status: {
    marginTop: 20,
    padding: "12px 16px",
    borderRadius: 8,
    background: "#f7fafc",
    color: "#4a5568",
    textAlign: "center",
  },
  outputBox: {
    marginTop: 24,
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    overflow: "hidden",
  },
  outputHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 16px",
    background: "#f7fafc",
    borderBottom: "1px solid #e2e8f0",
    fontWeight: 600,
  },
  copyBtn: {
    padding: "4px 12px",
    borderRadius: 6,
    border: "1px solid #cbd5e0",
    background: "#fff",
    cursor: "pointer",
    fontSize: 13,
  },
  transcriptText: {
    padding: 16,
    lineHeight: 1.8,
    color: "#2d3748",
    fontSize: 16,
  },
};
