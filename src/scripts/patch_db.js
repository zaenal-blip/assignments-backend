import pkg from 'pg';
const { Client } = pkg;
import dotenv from 'dotenv';
dotenv.config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function main() {
  await client.connect();
  console.log("Connected to DB");
  try {
    await client.query(`ALTER TABLE "qcc_participants" ADD COLUMN IF NOT EXISTS "tableNo" TEXT;`);
    console.log("Column added successfully");
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}
main();
