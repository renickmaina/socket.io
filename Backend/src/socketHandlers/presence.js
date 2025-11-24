// src/socketHandlers/presence.js
// Manage online/offline presence and broadcast presence updates
module.exports = function presenceHandler(io, socket, userPresence) {
  const userId = socket.data?.userId;
  if (!userId) return;

  // keep a set of socketIds per user (support multiple tabs)
  const addSocketForUser = (uId, socketId) => {
    const cur = userPresence.get(uId);
    if (cur) {
      cur.add(socketId);
    } else {
      userPresence.set(uId, new Set([socketId]));
    }
  };

  const removeSocketForUser = (uId, socketId) => {
    const cur = userPresence.get(uId);
    if (!cur) return;
    cur.delete(socketId);
    if (cur.size === 0) userPresence.delete(uId);
  };

  addSocketForUser(userId, socket.id);

  // notify other users that this user is online
  // We emit to a "presence:update" channel broadcast (can be scoped)
  const data = { userId, status: "online", timestamp: new Date() };
  // send to everyone (or you can only notify user's contacts)
  io.emit("presence:update", data);

  socket.on("presence:query", (targetUserIds = []) => {
    // client can ask for presence for a set of userIds
    const result = {};
    targetUserIds.forEach((id) => {
      result[id] = userPresence.has(id) ? "online" : "offline";
    });
    socket.emit("presence:response", result);
  });

  socket.on("disconnect", () => {
    removeSocketForUser(userId, socket.id);
    if (!userPresence.has(userId)) {
      // user fully offline now - emit offline
      io.emit("presence:update", { userId, status: "offline", timestamp: new Date() });
    }
  });
};
