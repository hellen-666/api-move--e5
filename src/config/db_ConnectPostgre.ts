import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg";

const connectionString = process.env.POSTGRE_URL;

const pool = new pg.Pool({ connectionString: connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient ({adapter});

export default prisma;