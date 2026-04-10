import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const chatEndRef = useRef(null);

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    // ✅ Allow text OR file
    if (!input.trim() && !file) return;

    const userMsg = {
      text: input || (file ? `📄 Uploaded: ${file.name}` : ""),
      sender: "user",
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    try {
      const formData = new FormData();
      formData.append("user_id", "student1");
      formData.append(
        "question",
        input || (file ? `Summarize this file: ${file.name}` : "")
      );

      if (file instanceof File) {
        formData.append("file", file);
      }

      const res = await fetch("http://127.0.0.1:8000/chat", {
        method: "POST",
        body: formData,
      });

      // ✅ Handle server errors
      if (!res.ok) {
        throw new Error("Server error");
      }

      const data = await res.json();

      const botMsg = {
        text:
          typeof data.response === "string"
            ? data.response
            : data.response?.content || "⚠️ No response",
        sender: "bot",
      };

      setMessages((prev) => [...prev, botMsg]);

      // ✅ Clear file after sending
      setFile(null);
    } catch (err) {
      console.error(err);

      setMessages((prev) => [
        ...prev,
        { text: "⚠️ Error connecting to server", sender: "bot" },
      ]);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>🤖 Academic Assistant</h2>

      <div style={styles.chatBox}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              ...styles.messageRow,
              justifyContent: msg.sender === "user" ? "flex-end" : "flex-start",
            }}
          >
            <div
              style={{
                ...styles.bubble,
                background:
                  msg.sender === "user"
                    ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                    : "#1e293b",
              }}
            >
              <ReactMarkdown>{msg.text}</ReactMarkdown>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* ✅ Show selected file */}
      {file && <div style={styles.filePreview}>📄 {file.name}</div>}

      {/* ✅ Input + Upload */}
      <div style={styles.inputArea}>
        {/* Upload Button */}
        <label style={styles.uploadBtn}>
          📎
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ display: "none" }}
          />
        </label>

        {/* Text Input */}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything or upload resume..."
          style={styles.input}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />

        {/* Send Button */}
        <button onClick={sendMessage} style={styles.button}>
          ➤
        </button>
      </div>
    </div>
  );
};

export default Chat;

const styles = {
  container: {
    background: "#0f172a",
    borderRadius: "20px",
    padding: "20px",
    height: "450px",
    display: "flex",
    flexDirection: "column",
    color: "white",
  },

  header: {
    textAlign: "center",
    marginBottom: "10px",
  },

  chatBox: {
    flex: 1,
    overflowY: "auto",
    padding: "10px",
  },

  messageRow: {
    display: "flex",
    marginBottom: "10px",
  },

  bubble: {
    padding: "12px 16px",
    borderRadius: "20px",
    maxWidth: "70%",
    fontSize: "14px",
    lineHeight: "1.4",
  },

  inputArea: {
    display: "flex",
    gap: "10px",
    marginTop: "10px",
  },

  input: {
    flex: 1,
    padding: "12px",
    borderRadius: "15px",
    border: "none",
    outline: "none",
    fontSize: "14px",
  },

  button: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "15px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  uploadBtn: {
    background: "#1e293b",
    padding: "10px",
    borderRadius: "50%",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  filePreview: {
    fontSize: "12px",
    marginTop: "5px",
    marginBottom: "5px",
    color: "#cbd5f5",
  },
};
