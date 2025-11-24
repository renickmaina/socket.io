// src/socketHandlers/index.js
const presenceHandler = require("./presence");
const typingHandler = require("./typing");
const conversationRooms = require("./conversationRooms");

module.exports = function registerHandlers(io, socket, userPresence) {
  // presence-related events + broadcasting
  presenceHandler(io, socket, userPresence);

  // typing indicator events
  typingHandler(io, socket);

  // join/leave conversation rooms
  conversationRooms(io, socket);
};
