import { defineConfig } from "@prisma/client";

export default defineConfig({
  datasource: {
    db: {
      provider: "postgresql", // or "mysql"
      url: process.env.DATABASE_URL!, // ✅ connection string here
    },
  },
});