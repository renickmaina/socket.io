export default function ChatListItem({ chat, selected, onClick, onlineUsers }) {
  const isOnline = onlineUsers.includes(chat.otherUser.id);

  return (
    <div
      onClick={onClick}
      className={`p-4 cursor-pointer flex items-center gap-3 ${
        selected ? "bg-blue-100" : "hover:bg-gray-100"
      }`}
    >
      <div className="relative">
        <img
          src={chat.otherUser.avatar}
          className="w-10 h-10 rounded-full"
        />

        {isOnline && (
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border"></span>
        )}
      </div>

      <div>
        <p className="font-semibold">{chat.otherUser.name}</p>
        <p className="text-xs text-gray-500">{chat.lastMessage}</p>
      </div>
    </div>
  );
}
