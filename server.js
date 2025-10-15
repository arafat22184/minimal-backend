// server.js
import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Create HTTP + Socket.IO server
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // replace with your frontend URL in production
    methods: ["GET", "POST"],
  },
});

// Initialize Gemini client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  socket.on("userMessage", async (msg) => {
    console.log("📩 Message from user:", msg);

    try {
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
      });

      // Generate a response
      const result = await model.generateContent(msg);
      const aiResponse = result.response.text();

      console.log("🤖 Bot reply:", aiResponse);
      socket.emit("botReply", aiResponse);
    } catch (error) {
      console.error("Gemini Error:", error);
      socket.emit(
        "botReply",
        "⚠️ Sorry, I couldn’t process that. Please try again later."
      );
    }
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
