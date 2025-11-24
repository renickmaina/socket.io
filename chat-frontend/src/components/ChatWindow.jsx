import React, { useEffect, useState, useRef } from "react";
import axios from "axios";

function ChatWindow({ currentChat, socket, onlineUsers }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef();

  useEffect(() => {
    if (!currentChat) return;

    const fetchMessages = async () => {
      const res = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/messages/${currentChat._id}`
      );
      setMessages(res.data);
    };
    fetchMessages();
  }, [currentChat]);

  // Listen for new messages
  useEffect(() => {
    socket.on("receiveMessage", (message) => {
      if (message.chatId === currentChat?._id) {
        setMessages((prev) => [...prev, message]);
      }
    });

    socket.on("typing", ({ chatId, isTyping }) => {
      if (chatId === currentChat?._id) setTyping(isTyping);
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("typing");
    };
  }, [currentChat, socket]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage) return;

    const messageData = {
      chatId: currentChat._id,
      text: newMessage,
    };

    await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/messages`,
      messageData
    );

    socket.emit("sendMessage", messageData);
    setMessages((prev) => [...prev, messageData]);
    setNewMessage("");
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    socket.emit("typing", { chatId: currentChat._id, isTyping: e.target.value.length > 0 });
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  if (!currentChat) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        Select a chat to start messaging
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-chatBg">
      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            ref={scrollRef}
            className={`mb-2 p-2 rounded-md max-w-xs ${
              msg.senderId === currentChat._id ? "bg-primary text-white ml-auto" : "bg-white"
            }`}
          >
            {msg.text}
          </div>
        ))}
        {typing && <div className="text-sm text-gray-400">Typing...</div>}
      </div>
      <form
        className="flex p-4 border-t border-gray-200"
        onSubmit={sendMessage}
      >
        <input
          type="text"
          value={newMessage}
          onChange={handleTyping}
          placeholder="Type a message..."
          className="flex-1 p-2 rounded-md border border-gray-300 focus:outline-none"
        />
        <button
          type="submit"
          className="ml-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-secondary"
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default ChatWindow;
