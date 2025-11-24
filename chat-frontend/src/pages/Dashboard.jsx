import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_API_BASE_URL, {
  withCredentials: true,
});

function Dashboard() {
  const [currentChat, setCurrentChat] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});

  useEffect(() => {
    // 1️⃣ ONLINE USERS LIST
    socket.on("onlineUsers", (users) => {
      setOnlineUsers(users);
    });

    // 2️⃣ TYPING STARTED
    socket.on("user-typing", ({ userId, name }) => {
      setTypingUsers((prev) => ({
        ...prev,
        [userId]: name,
      }));
    });

    // 3️⃣ TYPING STOPPED
    socket.on("user-stopped-typing", ({ userId }) => {
      setTypingUsers((prev) => {
        const newState = { ...prev };
        delete newState[userId];
        return newState;
      });
    });

    return () => {
      // Cleanup listeners
      socket.off("onlineUsers");
      socket.off("user-typing");
      socket.off("user-stopped-typing");
    };
  }, []);

  return (
    <div className="flex h-screen w-full">
      <Sidebar
        currentChat={currentChat}
        setCurrentChat={setCurrentChat}
        onlineUsers={onlineUsers}
        socket={socket}
      />

      <ChatWindow
        currentChat={currentChat}
        socket={socket}
        onlineUsers={onlineUsers}
        typingUsers={typingUsers}   
      />
    </div>
  );
}

export default Dashboard;
