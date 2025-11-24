// src/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const { connectDB } = require("./config/db");
const { socketAuthMiddleware } = require("./middleware/socketAuth");

const conversationRoutes = require("./routes/conversationRoutes");
const messageRoutes = require("./routes/messageRoutes");
const userRoutes = require("./routes/userRoutes");

const socketHandlers = require("./socketHandlers");

const app = express();
const httpServer = http.createServer(app);

connectDB();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map(o => o.trim())
  .filter(Boolean);

const defaultOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];
const corsOrigins = allowedOrigins.length ? allowedOrigins : defaultOrigins;

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || corsOrigins.includes(origin) || corsOrigins.includes("*")) {
      callback(null, true);
    } else {
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-User-Id"]
}));

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => res.send("Chat API OK"));
app.get("/healthz", (req, res) => res.json({ status: "ok" }));

app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);

app.use((req, res) => res.status(404).json({ message: "Not Found" }));
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  const response = { message: err.message || "Internal server error" };
  if (process.env.NODE_ENV !== "production") response.stack = err.stack;
  res.status(status).json(response);
});

// ----- Socket.IO -----
const io = new Server(httpServer, {
  cors: {
    origin: corsOrigins,
    credentials: true,
    methods: ["GET", "POST"]
  }
});

global.io = io; // keep for controllers' use (message emits)

io.use(socketAuthMiddleware); // attach userId to socket.data

// initialize presence map and handler wiring
const userPresence = new Map(); // userId -> socketId(s) (we will store set)
io.on("connection", (socket) => {
  // socket.data.userId was set in socketAuthMiddleware
  socketHandlers(io, socket, userPresence);
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  if (process.env.NODE_ENV !== "production") {
    console.log(`[${new Date().toISOString()}] Server ready on http://localhost:${PORT}`);
  }
});
