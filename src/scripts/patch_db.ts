import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("Adding tableNo column to qcc_participants safely...");
  try {
    // Check if column exists first to avoid error
    await prisma.$executeRawUnsafe(`ALTER TABLE "qcc_participants" ADD COLUMN IF NOT EXISTS "tableNo" TEXT;`);
    console.log("Column added successfully!");
  } catch (error) {
    console.error("Error patching DB:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
