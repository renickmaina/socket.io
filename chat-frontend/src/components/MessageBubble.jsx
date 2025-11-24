export default function MessageBubble({ message }) {
  const isMine = message.isMine;

  return (
    <div className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
      <div
        className={`px-4 py-2 rounded-xl max-w-xs ${
          isMine ? "bg-blue-500 text-white" : "bg-gray-200"
        }`}
      >
        {message.text}
      </div>
    </div>
  );
}
