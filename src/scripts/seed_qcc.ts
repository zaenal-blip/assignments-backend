import { prisma } from '../lib/prisma.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const xlsx = require('xlsx');
import path from 'path';

async function main() {
  console.log("Starting QCC seeder...");
  try {
    const filePath = path.resolve(process.cwd(), 'assets', 'qcc.xlsx');
    console.log("Reading file:", filePath);
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Parse as json array of objects using the first row as headers
    const data = xlsx.utils.sheet_to_json(worksheet);
    
    console.log(`Found ${data.length} rows to insert.`);

    // Clear existing
    await prisma.qccParticipant.deleteMany();
    console.log("Cleared existing participants.");

    // Map data to the schema
    const participants = data.map((row: any) => ({
      name: row['NAMA'],
      singkatan: row['SINGKATAN'],
      area: row['AREA'],
      code: row['CODE'],
      tableNo: row['Table No'] ? String(row['Table No']) : null,
      status: 'Waiting'
    })).filter((p: any) => p.name && p.code); // Basic validation

    // Bulk create
    const result = await prisma.qccParticipant.createMany({
      data: participants,
      skipDuplicates: true
    });

    console.log(`Successfully seeded ${result.count} participants.`);

  } catch (error) {
    console.error("Failed to seed QCC participants:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
