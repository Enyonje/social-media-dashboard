import { PrismaClient } from "@prisma/client";

const globalAny = global as unknown as { prisma?: PrismaClient };

export const prisma =
  globalAny.prisma ??
  new PrismaClient({
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") globalAny.prisma = prisma;