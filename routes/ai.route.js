import e from "express";
// controllers
import { chat } from "../controllers/aiControllers.js";

const aiRouter = e.Router();

aiRouter.get("/DMT-1-flash", chat);

export default aiRouter;
