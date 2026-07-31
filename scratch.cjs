const xlsx = require('xlsx');

try {
  const workbook = xlsx.readFile('c:\\epkd\\ass-board-tps\\backend\\assets\\qcc.xlsx');
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const data = xlsx.utils.sheet_to_json(worksheet, { header: 1 });
  
  console.log("Columns:", data[0]);
  console.log("Sample 1:", data[1]);
  console.log("Sample 2:", data[2]);
} catch (err) {
  console.error("Error reading excel file:", err);
}
