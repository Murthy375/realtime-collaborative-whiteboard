// express
import express from "express";
const router = express.Router();

// controllers
import { registerUserContoller } from "../controllers/auth.controller.js";

router.post("/register", registerUserContoller);

export default router;
