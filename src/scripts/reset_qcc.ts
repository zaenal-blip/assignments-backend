import { prisma } from '../lib/prisma.js';

async function main() {
  console.log("Resetting QCC participants...");
  try {
    const result = await prisma.qccParticipant.updateMany({
      data: {
        status: 'Waiting',
        checkInTime: null
      }
    });

    console.log(`Successfully reset ${result.count} participants.`);
  } catch (error) {
    console.error("Failed to reset QCC participants:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
