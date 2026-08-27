import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "info", "warn", "error"] : ["error"],
});

// Maneja reconexión automática en caso de panic del query engine
process.on("uncaughtException", (err) => {
  if (err.message?.includes("timer has gone away")) {
    console.error("[DB] Query Engine panic - reiniciando...");
    process.exit(1); // Hostinger reinicia automáticamente el proceso
  }
  console.error("[DB] Error no manejado:", err);
});

export default prisma;
