import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import path from "path";
import http from "http";
import { Server } from "socket.io";
import pool from "./db.js";

// ✅ Load environment variables
dotenv.config();

// ✅ Initialize Express app
const app = express();

// ====================
// Security & Middleware Setup
// ====================

const frontendOrigins = [
  "http://localhost:5001",
  "http://127.0.0.1:5001",
  "http://192.168.1.12:5001", // LAN access
];

app.use(
  helmet({
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: false,
  })
);

app.use((req, res, next) => {
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.setHeader("Cross-Origin-Embedder-Policy", "unsafe-none");
  next();
});

app.use(express.json());

app.use(
  cors({
    origin: frontendOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// ✅ Handle preflight requests
app.options("*", cors());

// ====================
// Static File Serving
// ====================

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// ====================
// Database Connection
// ====================

pool
  .connect()
  .then(() => console.log("✅ Connected to PostgreSQL database"))
  .catch((err) => console.error("❌ Database connection error:", err));

// ====================
// Socket.IO Setup
// ====================

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: frontendOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

// ✅ Make Socket.IO accessible to routes
app.set("io", io);

io.on("connection", (socket) => {
  console.log("✅ Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

// ====================
// Import Routes
// ====================

import reportRoutes from "./routes/reportRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import userRoutes from "./routes/user.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";
import claimRoutes from "./routes/claimRoutes.js";




// ====================
// API Routes
// ====================

app.use("/api/user", userRoutes);                 // User management
app.use("/api", reportRoutes);                    // Report system
app.use("/api/auth", authRoutes);                 // Authentication
app.use("/api/profile", profileRoutes);           // Profile management
app.use("/api/notifications", notificationRoutes);// Notifications
app.use("/api/items", itemRoutes);                // Items management ✅
app.use("/api/claims", claimRoutes);

// ====================
// Catch-All 404 Handler
// ====================

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ====================
// Server Startup
// ====================

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server with Socket.IO running on port ${PORT}`);
});
