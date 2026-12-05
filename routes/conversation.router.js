import e from "express";
import { addConversation } from "../controllers/conversationController.js";

const conversationRouter = e.Router();


conversationRouter.post("/",addConversation)

export default conversationRouter;
