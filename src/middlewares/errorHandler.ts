import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppErrors } from "../errors/appErrors.js"
import prisma from "../config/db_ConnectPostgre.js";

interface ErrorResponseBody{
    mensagem: string;
    erros?: Array<{
    campo: string;
        mensagem: string;
}>;
}

    //Contratro para padronização de respostas de erro relacionado ao Prisma
interface PrismaError{
    code?: string;
    name?: string;
    meta?: { target?: string[] | string };
    cause?: string;
}

export function notFoundHandler(req: Request, res: Response, next: NextFunction): void{
    next(new AppErrors('Rota não encontrada: ${req.method} ${req.originalUrl}', 404));
}

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void{
    if(err instanceof AppErrors){
        res.status(err.statusCode).json({
        mensagem: err.message,
        } satisfies ErrorResponseBody);

        return;

    }

    if(err instanceof SyntaxError && "status" in err &&
        (err as {status?: number}).status === 400  && "body" in err){
        res.status(400).json({
            mensagem: "Requisição inválida. Verifique a sintaxe JSON.",
        } satisfies ErrorResponseBody);

        return;
    }

        if(err instanceof ZodError){
        const errorsFormat = err.issues.map((issue) => ({
            campo: issue.path.join("."),
            mensagem: issue.message,
        }));

        res.status(400).json({
            mensagem: "Erro de validação de dados.",
            erros: errorsFormat,
        } satisfies ErrorResponseBody);

        return;
    }

    if(typeof err === "object" && err !== null){
        const prismaErr = err as PrismaError;

        //P2002 Código do prisma para violação de chave única (@unique) - Ex: Email já cadastrado
        if(prismaErr.code === "P2002"){
            const target = prismaErr.meta?.target;
            const campo = Array.isArray(target) ? target.join(", ") : target;
            
            res.status(409).json({
                mensagem: campo
                ? `Conflito de dados: O valor fornecido para o campo(s) "${campo}" já existe.`
                : "Conflito de dados: O valor fornecido já existe."
            } satisfies ErrorResponseBody);

            return;
        }

        //P2025 Código do prisma quando um registro não é encontrado em update/delete
        if(prismaErr.code === "P2025"){
            res.status(404).json({
                mensagem: "Registro não encontrado no banco de dados."
            } satisfies ErrorResponseBody);

            return;
        }

        //P2003 Código do prisma para flaha de integridade referencial
        if(prismaErr.code === "P2003"){
            res.status(400).json({
                mensagem: "Operação inválida: referência a um registro inexistente."
            } satisfies ErrorResponseBody);

            return;
        }

        //P2023 Código do prisma para tipo de dado inválido na consulta (UUID malformado)
        if(
            prismaErr.code === "P2023" ||
            prismaErr.code === "PrismaClientValidationError"
        ){
            res.status(400).json({
                mensagem: "Formato de identificador ou parâmetro inválido."
            } satisfies ErrorResponseBody);

            return;
        }

        //JWT - Verifica se é um de expiração do token do JWT
        if(prismaErr.name === "TokenExpiredError"){
            res.status(401).json({
                mensagem: "Token expirado. Faça o login novamente."
            } satisfies ErrorResponseBody);

            return;
        }

        //JWT - Verifica erros no token do JWT (adulteração ou malformação)
        if(prismaErr.name === "JsonWebTokenError"){
            res.status(401).json({
                mensagem: "Token de autenticação inválido."
            } satisfies ErrorResponseBody);

            return;
        }
    }

    //Fallback Final - Qualquer erro inesperado não tratado acima cairá aqui
    console.error("[ERROR NÃO TRATADO]:", err);

    res.status(500).json({
        mensagem: "Erro interno do servidor."
    } satisfies ErrorResponseBody);
}
