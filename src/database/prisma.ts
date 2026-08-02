import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "production" ? [] : ["query"], //nesta linha, estamos dizendo que se estivermos em produção, não queremos logar nada, mas se estivermos em desenvolvimento, queremos logar as queries do prisma
});
