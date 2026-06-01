import { useEffect, useRef, useState } from "react";

/* ---------------- MOCK CONVERSATIONS ---------------- */

const mockConversations = [
  {
    id: 1,
    title: "Product Inquiry",
    lastMessage: "Ask me about products",
    messages: [
      {
        id: 1,
        sender: "bot",
        text: "Hello! I'm your AI shopping assistant. What product are you looking for?"
      }
    ]
  }
];

/* ---------------- COMPONENT ---------------- */

export default function ChatDashboard() {

  const [conversations] = useState(mockConversations);
  const [messages, setMessages] = useState(mockConversations[0].messages);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const nextIdRef = useRef(100);

  /* ---------------- AUTO SCROLL ---------------- */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ---------------- SEND MESSAGE ---------------- */

  const handleSend = async (presetMessage) => {

    const messageToSend = presetMessage || inputValue;

    if (!messageToSend.trim()) return;

    const userText = messageToSend;

    const userMessage = {
      id: nextIdRef.current++,
      sender: "user",
      text: userText
    };

    setMessages(prev => [...prev, userMessage]);

    if (!presetMessage) {
      setInputValue("");
    }
    setIsTyping(true);

    try {

      const res = await fetch("http://127.0.0.1:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userText
        })
      });

      if (!res.ok) {
        throw new Error(`Chat API failed with status ${res.status}`);
      }

      const data = await res.json();

      const botMessages = [];

      /* BOT TEXT */

      botMessages.push({
        id: nextIdRef.current++,
        sender: "bot",
        text: data.reply
      });

      /* PRODUCT CARDS */

      if (data.products && data.products.length > 0) {

        data.products.forEach(product => {
          botMessages.push({
            id: nextIdRef.current++,
            sender: "bot",
            product
          });
        });

      }

      setMessages(prev => [...prev, ...botMessages]);

    } catch (error) {

      console.error(error);

      setMessages(prev => [
        ...prev,
        {
          id: nextIdRef.current++,
          sender: "bot",
          text: "Error connecting to AI service."
        }
      ]);
    }

    setIsTyping(false);
  };

  /* ---------------- UI ---------------- */

  return (

    <div className="h-screen flex bg-gray-100">

      {/* Sidebar */}

      <div className="w-64 bg-white border-r p-4">

        <h2 className="font-bold text-lg mb-4">Conversations</h2>

        {conversations.map(c => (

          <div
            key={c.id}
            className="p-3 mb-2 cursor-pointer hover:bg-gray-100 rounded"
          >

            <p className="font-semibold text-base">{c.title}</p>

            <p className="text-sm text-gray-500">
              {c.lastMessage}
            </p>

          </div>

        ))}

      </div>

      {/* Chat Area */}

      <div className="flex-1 flex flex-col">

        {/* Header */}

        <div className="bg-blue-600 text-white px-4 py-3">
          <p className="font-bold text-lg">Enterprise AI Shopping Support</p>
          <p className="text-xs text-blue-100">Conversational product assistance</p>
        </div>

        {/* Messages */}

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2">
              {["running shoes under 1000", "shirts", "kurta"].map((query) => (
                <button
                  key={query}
                  type="button"
                  onClick={() => handleSend(query)}
                  className="rounded border bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  {query}
                </button>
              ))}
            </div>
          )}

          {messages.map(msg => (

            <div key={msg.id}>

              {/* USER MESSAGE */}

              {msg.sender === "user" && (

                <div className="bg-blue-600 text-white p-3 rounded-lg ml-auto max-w-md text-base">
                  {msg.text}
                </div>

              )}

              {/* BOT TEXT MESSAGE */}

              {msg.sender === "bot" && msg.text && (

                <div className="bg-white border p-3 rounded-lg max-w-md text-base">
                  {msg.text}
                </div>

              )}

              {/* PRODUCT CARD */}

              {msg.product && (

                <div className="bg-white border rounded-lg p-4 w-72 shadow">

                  <h4 className="font-semibold text-base">
                    {msg.product.title}
                  </h4>

                  <p className="text-gray-600 text-sm">
                    Brand: {msg.product.brand || "Unknown"}
                  </p>

                  <p className="text-blue-600 font-bold mt-1 text-base">
                    Rs. {msg.product.price}
                  </p>

                  <a
                    href={msg.product.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline text-sm mt-2 block"
                  >
                    View Product
                  </a>

                </div>

              )}

            </div>

          ))}

          {isTyping && (
            <div className="text-base text-gray-500">
              AI is typing...
            </div>
          )}

          <div ref={messagesEndRef} />

        </div>

        {/* Input */}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="border-t p-3 flex gap-2"
        >

          <input
            value={inputValue}
            onChange={(e) =>
              setInputValue(e.target.value)
            }
            placeholder="Search products..."
            className="flex-1 border rounded px-3 py-2 text-base"
          />

          <button
            type="submit"
            className="bg-blue-600 text-white px-4 rounded text-base"
          >
            Send
          </button>

        </form>

      </div>

    </div>

  );
}
