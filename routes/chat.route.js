import {
  getActiveChats,
  getArchivedChats,
  getChat,
  toggleChat,
  deleteChat,
  changeChatName
} from "../controllers/chatController.js";
import e from "express";

const chatRouter = e.Router();

chatRouter.get("/active/:id", getActiveChats);
chatRouter.get("/archived:id", getArchivedChats);
chatRouter.get("/:chatId", getChat);
chatRouter.delete("/:chatId", deleteChat);
chatRouter.patch("/toggle/:chatId", toggleChat);
chatRouter.patch("/title/:chatId", changeChatName);

export default chatRouter;
