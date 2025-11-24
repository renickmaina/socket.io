// src/socketHandlers/conversationRooms.js
module.exports = function conversationRooms(io, socket) {
  socket.on("conversation:join", (conversationId) => {
    if (!conversationId) return;
    socket.join(conversationId);
  });

  socket.on("conversation:leave", (conversationId) => {
    if (!conversationId) return;
    socket.leave(conversationId);
  });

  // optional: client may ask to list rooms socket is in:
  socket.on("conversation:list", () => {
    socket.emit("conversation:list:response", Array.from(socket.rooms));
  });
};
