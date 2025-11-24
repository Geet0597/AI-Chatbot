import { useState, useEffect, useRef } from "react";
import { sendMessageToBackend } from "../api/chatApi";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const { reply, source } = await sendMessageToBackend(input);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: reply,
          source: source === "database" ? "📁 Stored Answer" : "🤖 Gemini AI",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "⚠️ Something went wrong. Try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div
      style={{ padding: "10px" }}
      className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700"
    >
      {/* Header */}
      <div className="text-white font-semibold text-2xl mb-4 tracking-wide flex items-center gap-2">
        🤖 AI Chat Assistant
      </div>

      {/* Chat Container */}
      <div className="w-full max-w-3xl h-[75vh] bg-white/15 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 flex flex-col overflow-hidden">
        {/* Chat Messages */}
        <div
          style={{ padding: "12px" }}
          className="flex-1 overflow-y-auto space-y-4 scrollbar-thin scrollbar-thumb-white/40"
        >
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex items-start gap-3 ${
                m.sender === "user" ? "justify-end" : ""
              }`}
            >
              {/* Bot Icon */}
              {m.sender === "bot" && (
                <div className="w-8 h-8 bg-white text-indigo-600 rounded-full flex items-center justify-center shadow-md">
                  🤖
                </div>
              )}

              <div
                className={`px-5 py-3 text-sm rounded-xl max-w-[70%] shadow-md animate-fade ${
                  m.sender === "user"
                    ? "bg-indigo-500 text-white rounded-br-none"
                    : "bg-white text-gray-700 rounded-bl-none"
                }`}
              >
                {m.text}
                {m.source && (
                  <p className="text-[10px] mt-1 text-gray-500 italic">
                    {m.source}
                  </p>
                )}
              </div>

              {/* User Icon */}
              {m.sender === "user" && (
                <div className="w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-md">
                  🧑
                </div>
              )}
            </div>
          ))}

          {/* Loading animation */}
          {loading && (
            <div className="flex items-center gap-2 text-white text-sm animate-pulse">
              <span className="w-2 h-2 bg-white rounded-full"></span>
              <span className="w-2 h-2 bg-white rounded-full"></span>
              <span className="w-2 h-2 bg-white rounded-full"></span>
            </div>
          )}

          <div ref={chatEndRef}></div>
        </div>

        {/* Input Area */}
        <div
          style={{ padding: "10px" }}
          className="bg-white/20 backdrop-blur-lg border-t border-white/20 flex items-center gap-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your message..."
            className="flex-1 rounded-full bg-white/70 placeholder-gray-500 text-gray-900 shadow-inner focus:ring-2 focus:ring-indigo-300 outline-none"
            style={{ padding: "10px" }}
          />

          <button
            onClick={sendMessage}
            disabled={loading}
            className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-full font-medium shadow-lg hover:opacity-90 disabled:opacity-40 transition-all active:scale-95"
            style={{ padding: "5px 10px", marginLeft: "5px" }}
          >
            ➤
          </button>
        </div>
      </div>

      <p className="text-white/80 text-xs mt-4">
        ⚡ Hybrid Memory: Database + Gemini AI
      </p>
    </div>
  );
}
