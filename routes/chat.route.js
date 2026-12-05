import {
  getActiveChats,
  getArchivedChats,
  getChat,
  toggleChat,
} from "../controllers/chatController.js";
import e from "express";

const chatRouter = e.Router();

chatRouter.get("/active", getActiveChats);
chatRouter.get("/archived", getArchivedChats);
chatRouter.get("/:chatId", getChat);
chatRouter.patch("/toggle/:chatId", toggleChat);

export default chatRouter;
