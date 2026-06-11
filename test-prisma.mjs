import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  try {
    await prisma.$connect();
    console.log("Successfully connected to the database!");
  } catch (e) {
    console.error("Failed to connect to the database:", e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
