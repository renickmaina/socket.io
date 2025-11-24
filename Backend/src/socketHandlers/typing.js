// src/socketHandlers/typing.js
// typing indicators per conversation (join/leave not required)
module.exports = function typingHandler(io, socket) {
  // socket.data.userId is available
  const userId = socket.data?.userId;

  socket.on("typing:start", ({ conversationId }) => {
    if (!conversationId) return;
    // broadcast to other members in the conversation room
    socket.to(conversationId).emit("typing:update", {
      conversationId,
      userId,
      typing: true,
      timestamp: new Date()
    });
  });

  socket.on("typing:stop", ({ conversationId }) => {
    if (!conversationId) return;
    socket.to(conversationId).emit("typing:update", {
      conversationId,
      userId,
      typing: false,
      timestamp: new Date()
    });
  });

  // optional: throttled/heartbeat typing - client can call every 2s while typing
};
