import express from "express";
import { googleAuth, Logout } from "../controllers/auth.controller.js";


const authRouter = express.Router();
authRouter.post("/google",googleAuth)
authRouter.get("/logout",Logout)

export default authRouter;