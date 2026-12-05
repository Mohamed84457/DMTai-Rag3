import e from "express";
import { makeUser } from "../controllers/userController.js";

const userRouter = e.Router();

userRouter.post("/", makeUser);

export default userRouter;
