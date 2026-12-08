// express
import express from "express";
const router = express.Router();

// validations middleware
import {
  validateRegisterRequest,
  validateLoginRequest,
} from "../middlewares/auth.validate.js";

// controllers
import {
  registerUserController,
  loginUserController,
} from "../controllers/auth.controller.js";

router.post("/register", validateRegisterRequest, registerUserController);
router.post("/login", validateLoginRequest, loginUserController);

export default router;
