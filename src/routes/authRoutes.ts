//IMPORTAÇÕES
import { Router } from "express";
import { AuthController } from "../controllers/authController.js";
import { PostgresUserRepository } from "../repositories/PostgresUserRepository.js";

const authRouter = Router();

const userRepository = new PostgresUserRepository();
const authController = new AuthController(userRepository);

authRouter.post("/register", authController.register);

export default authRouter;