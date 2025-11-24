import React, { useEffect, useState } from "react";
import axios from "axios";

function Sidebar({ currentChat, setCurrentChat, onlineUsers, socket }) {
  const [chats, setChats] = useState([]);

  useEffect(() => {
    const fetchChats = async () => {
      const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/chats`);
      setChats(res.data);
    };
    fetchChats();
  }, []);

  return (
    <div className="w-1/4 bg-white border-r border-gray-200 flex flex-col">
      <h2 className="p-4 text-xl font-bold border-b">Chats</h2>
      <ul className="flex-1 overflow-y-auto">
        {chats.map((chat) => (
          <li
            key={chat._id}
            className={`p-4 cursor-pointer hover:bg-gray-100 ${
              currentChat?._id === chat._id ? "bg-gray-100" : ""
            }`}
            onClick={() => setCurrentChat(chat)}
          >
            <div className="flex justify-between items-center">
              <span>{chat.name}</span>
              {onlineUsers.includes(chat._id) && (
                <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Sidebar;
