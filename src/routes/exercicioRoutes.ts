//IMPORTA O METODO ROUTER DO EXPRESS (GERENCIAR ROTAS)
import { Router } from "express";

//IMPORTA O CONTROLLER DE EXERCICIOS
import ExercicioController from "../controllers/exercicioController.js"
import type { IExercicioRepository }from "../repositories/IExercicioRepository.js"
import { MongoExercicioRepository } from "../repositories/MongoExercicioRepository.js";
import { PostgresExercicioRepository } from "../repositories/PostgresExercicioRepository.js";

//IMPORTA O MIDDLEWARE (VALIDAÇÃO DE DADOS)
import { validarDados } from "../middlewares/dataValidator.js";

//IMPORTA OS SCHEMAS DO ZOD (VALIDADOR)
import { criarExercicioValidator, atualizarExercicioValidator } from "../validators/exercicioValidator.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

//INICIALIZAR O GERENCIADOR DE ROTAS DO EXPRESS
const router = Router();

//INJEÇÃO DE DEPENDÊNCIA INSTANCIA O REPOSITÓRIO E INJETA NO CONTROLLER
const exercicioRepository: IExercicioRepository =
    process.env.DB_TYPE === "postgres"
        ? new PostgresExercicioRepository()
        : new MongoExercicioRepository;

const exercicioController = new ExercicioController(exercicioRepository);

//1º ROTAS ESTÁTICAS DE BUSCA
router.get("/exercicio", (req, res) => exercicioController.listar(req, res));
router.get("/exercicio/busca", (req, res) => exercicioController.buscaPorFiltro(req, res));

//2º ROTA DINÂMICA DE BUSCA
router.get("/exercicio/:id",(req, res) =>  exercicioController.buscarPorId(req, res));

//3º ROTAS ESTÁTICA/DINÂMICAS DE ESCRITA E REMOÇÃO
router.post("/exercicio", authMiddleware, validarDados(criarExercicioValidator), (req, res) => exercicioController.cadastrar(req, res));
router.put("/exercicio/:id", authMiddleware, validarDados(atualizarExercicioValidator), (req, res) => exercicioController.atualizar(req as any, res));
router.patch("/exercicio/:id", authMiddleware, validarDados(atualizarExercicioValidator), (req, res) => exercicioController.atualizarParcial(req as any, res));
router.delete<{ id: string }>("/exercicio/:id ", authMiddleware, (req, res) => exercicioController.deletar(req, res));

//EXPORTAR
export default router;

