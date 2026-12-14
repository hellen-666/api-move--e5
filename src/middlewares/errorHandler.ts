import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppErrors } from "../errors/appErrors.js";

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

export function notFoundErrorHandler(req: Request, res: Response, next: NextFunction): void{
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

        if(prismaErr.code === "P2002"){
            const target = prismaErr.meta?.target;
            const campo = Array.isArray(target) ? target.join(", ") : target;
            
            res.status(409).json({
                mensagem: campo
                ? `Conflito de dados: O valor fornecido para o campo(s) "${campo}" já existe.`
                : "Conflito de dados: O valor fornecido já existe."
            } satisfies ErrorResponseBody);
        }
    }
}
