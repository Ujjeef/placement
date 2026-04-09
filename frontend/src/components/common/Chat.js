
// //
// import React, { useState } from "react";

// const Chat = () => {
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");

//   const sendMessage = async () => {
//     if (!input.trim()) return;

//     // Add user message
//     const userMsg = { text: input, sender: "user" };
//     setMessages((prev) => [...prev, userMsg]);

//     try {
//       const res = await fetch("http://localhost:5000/api/student/chat", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           "Authorization": `Bearer ${localStorage.getItem("token")}`,
//         },
//         body: JSON.stringify({ message: input }),
//       });

//       const data = await res.json();

//       // Handle different backend response formats
//       const botMsg = {
//         sender: "bot",
//         text:
//           data.reply ||
//           data.response ||
//           data.message ||
//           "No response from server",
//       };

//       setMessages((prev) => [...prev, botMsg]);
//     } catch (err) {
//       console.error(err);

//       setMessages((prev) => [
//         ...prev,
//         { sender: "bot", text: "⚠️ Error getting response" },
//       ]);
//     }

//     setInput("");
//   };

//   return (
//     <div
//       style={{
//         background: "#0f172a",
//         borderRadius: "20px",
//         padding: "20px",
//         color: "white",
//         height: "400px",
//         display: "flex",
//         flexDirection: "column",
//       }}
//     >
//       <h2>🤖 Academic Assistant</h2>

//       {/* Chat Messages */}
//       <div style={{ flex: 1, overflowY: "auto", marginBottom: "10px" }}>
//         {messages.map((msg, i) => (
//           <div
//             key={i}
//             style={{
//               textAlign: msg.sender === "user" ? "right" : "left",
//               margin: "10px 0",
//             }}
//           >
//             <span
//               style={{
//                 background: msg.sender === "user" ? "#2563eb" : "#1e293b",
//                 padding: "10px",
//                 borderRadius: "15px",
//                 display: "inline-block",
//                 maxWidth: "70%",
//               }}
//             >
//               {msg.text}
//             </span>
//           </div>
//         ))}
//       </div>

//       {/* Input Section */}
//       <div style={{ display: "flex", gap: "10px" }}>
//         <input
//           value={input}
//           onChange={(e) => setInput(e.target.value)}
//           placeholder="Ask academic question..."
//           style={{
//             flex: 1,
//             padding: "12px",
//             borderRadius: "15px",
//             border: "none",
//             outline: "none",
//           }}
//           onKeyDown={(e) => {
//             if (e.key === "Enter") sendMessage();
//           }}
//         />

//         <button
//           onClick={sendMessage}
//           style={{
//             backgroundColor: "#2563eb",
//             color: "white",
//             padding: "10px 20px",
//             border: "none",
//             borderRadius: "15px",
//             fontSize: "16px",
//             cursor: "pointer",
//           }}
//         >
//           Send
//         </button>
//       </div>
//     </div>
//   );
// };

// export default Chat;


import React, { useState } from "react";

const Chat = () => {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi 👋 I'm your academic assistant!" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer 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", // 🔴 replace this
        },
        body: JSON.stringify({
          model: "llama3-70b-8192",
          messages: [...messages, userMessage],
        }),
      });

      const data = await res.json();

      console.log("API RESPONSE:", data); // 🔍 debug

      const reply =
        data?.choices?.[0]?.message?.content || "⚠️ No response from AI";

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "❌ Error connecting to AI" },
      ]);
    }

    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div style={{ height: "80vh", display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, overflowY: "auto", padding: "10px" }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              margin: "8px 0",
              textAlign: msg.role === "user" ? "right" : "left",
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "10px",
                borderRadius: "10px",
                background:
                  msg.role === "user" ? "#007bff" : "#e5e5ea",
                color: msg.role === "user" ? "#fff" : "#000",
                maxWidth: "70%",
              }}
            >
              {msg.content}
            </span>
          </div>
        ))}
        {loading && <p>Typing...</p>}
      </div>

      <div style={{ display: "flex", borderTop: "1px solid #ccc" }}>
        <input
          style={{ flex: 1, padding: "10px" }}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
        />
        <button onClick={sendMessage} style={{ padding: "10px 20px" }}>
          Send
        </button>
      </div>
    </div>
  );
};

export default Chat;