import { useEffect, useRef, useState } from "react";

function App() {
  const [input, setInput] = useState("");


  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hey 👋 I'm your AI assistant. Ask me anything!"
    }
  ]);

  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    if (!input.trim()) return;

    const userMessage = {
      role: "user",
      content: input
    };

  
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch("https://chatbot-kw9z.onrender.com/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },

        
        body: JSON.stringify({
          messages: updatedMessages
        })
      });

      const data = await response.json();

      const assistantMessage = {
        role: "assistant",
        content: data.message
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Something went wrong ⚠️"
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-screen flex flex-col bg-gray-950 text-white">

      
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold">AI Assistant</h1>
      </div>

      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`p-3 rounded-xl max-w-[70%] ${
                msg.role === "user"
                  ? "bg-blue-600"
                  : "bg-gray-800"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="text-gray-400 text-sm">AI is thinking...</div>
        )}

        <div ref={chatEndRef} />
      </div>

      
      <div className="p-4 border-t border-gray-800 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="flex-1 p-3 bg-gray-900 rounded-lg outline-none"
          placeholder="Ask something..."
        />

        <button
          onClick={sendMessage}
          disabled={loading}
          className="bg-blue-600 px-5 rounded-lg disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
