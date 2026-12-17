import express from "express";
import type { Request, Response } from "express";
import exercicioRoutes from "./routes/exercicioRoutes.js";
import swaggerUi from "swagger-ui-express";
import { swaggerDocument } from "./docs/swagger.js";
import authRoutes from "./routes/authRoutes.js";
import cors from "cors";
import helmet from "helmet";
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

//PROTEÇÃO DO CABEÇALHO HTTP NA CAMADA DE ENTRADA
app.use(helmet());

//CORS: LIBERAÇÃO CONTROLADA DE CONSUMO EXTERNO
const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()): "*";

app.use(
    cors({
        origin: allowedOrigins,
        methods: ["GET", "POST", "PUT", "PACTH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

//MIDDLEWARE
app.use(express.json());
app.set("json spaces", 2);

//ROTA DA DOCUMENTAÇÃO INTERATIVA (SWAGGER)
app.use("/docs", swaggerUi.serve, swaggerUi.setup (swaggerDocument))

//ROTA BASE
app.get("/", (req: Request, res: Response) => {
    res.status(200).send("Move+ - Academy");
});

//REGISTRAR AS ROTAS DE "EXERCÍCIOS" NA APLICAÇÃO
app.use(exercicioRoutes);
app.use(authRoutes);

//REGISTRAR AS ROTAS DE ERROS
app.use(notFoundHandler);
app.use(errorHandler);

export default app;