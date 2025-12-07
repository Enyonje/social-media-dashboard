"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
exports.default = (0, client_1.defineConfig)({
    datasource: {
        db: {
            provider: "postgresql", // or "mysql"
            url: process.env.DATABASE_URL, // ✅ connection string here
        },
    },
});
//# sourceMappingURL=prisma.config.js.map