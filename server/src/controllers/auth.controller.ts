// express
import type { Request, Response, NextFunction } from "express";

// services
import { registerUserService } from "../services/auth.service.js";

export async function registerUserContoller(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
        const validationResult = req.body;

        const newlyRegisteredUser = await registerUserService(validationResult);
        if (!newlyRegisteredUser) {
            res.status(409).json({ error: "User with this email already exists" });
            return;
        }

        res.status(201).json({ user: newlyRegisteredUser });
    } catch (error) {
        next(error);
    }
}