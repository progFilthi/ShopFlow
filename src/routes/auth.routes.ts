import { Router } from "express";
import { authControllers } from "../controllers/auth.controller";

export const authRoutes = Router();

authRoutes.post("/register", authControllers.register);
authRoutes.post("/login", authControllers.login);
