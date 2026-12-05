import "dotenv/config";

import express from "express";
import cors from "cors";

import { connectDB } from "./config/db.js";

import aiRouter from "./routes/ai.route.js";
import userRouter from "./routes/user.route.js";
import chatRouter from "./routes/chat.route.js";
import conversationRouter from "./routes/conversation.router.js";

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
    credentials: true,
  }),
);

app.use(express.json());

app.use("/api/user", userRouter);
app.use("/api/chats", chatRouter);
app.use("/api/conversation", conversationRouter);
app.use("/api/chat", aiRouter);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Wasla AI running on port ${PORT}`);
  });
};

startServer();
