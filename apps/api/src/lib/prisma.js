"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
const globalAny = global;
exports.prisma = globalAny.prisma ??
    new client_1.PrismaClient({
        log: ["error", "warn"],
    });
if (process.env.NODE_ENV !== "production")
    globalAny.prisma = exports.prisma;
//# sourceMappingURL=prisma.js.map