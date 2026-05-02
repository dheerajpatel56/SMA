import * as XLSX from 'xlsx';
import fs from 'fs';
import { computeAnalytics } from './src/utils/analyticsEngine.js';

const normalizeDataGrid = (grid) => {
  if (!grid || grid.length < 2) return [];

  // 1. Find the subject header row (contains "STUDENT" or "NAME")
  let subjectRowIdx = -1;
  for (let i = 0; i < grid.length; i++) {
    const row = grid[i] || [];
    const rowStr = row.join(' ').toUpperCase();
    if (rowStr.includes('STUDENT') || rowStr.includes('NAME')) {
      subjectRowIdx = i;
      break;
    }
  }

  if (subjectRowIdx === -1) {
    subjectRowIdx = grid.findIndex(row => row.length > 1);
    if (subjectRowIdx === -1) return [];
  }

  const row1 = grid[subjectRowIdx];
  const testRowIdx = subjectRowIdx > 0 ? subjectRowIdx - 1 : -1;
  const row0 = testRowIdx !== -1 ? grid[testRowIdx] : [];
  const studentRows = grid.slice(subjectRowIdx + 1);

  // 2. Find column for student name
  let studentColIdx = 0;
  for (let j = 0; j < row1.length; j++) {
    const cell = row1[j]?.toString().toUpperCase() || '';
    if (cell.includes('STUDENT') || cell.includes('NAME')) {
      studentColIdx = j;
      break;
    }
  }

  // 3. Parse Col Mapping
  const colMappings = {};
  let currentTest = 'Default Test';

  for (let i = studentColIdx + 1; i < row1.length; i++) {
    if (row0[i] && typeof row0[i] === 'string' && row0[i].trim() !== '') {
      currentTest = row0[i].trim();
    }
    
    const subjectRaw = row1[i] ? row1[i].toString().replace(/\s+/g, ' ').trim() : '';
    if (!subjectRaw || subjectRaw.length < 2) continue;
    if (subjectRaw.toUpperCase().includes('S.NO')) continue;
    if (subjectRaw.toUpperCase().includes('S>NO')) continue;
    if (subjectRaw.toUpperCase().includes('S NO')) continue;

    let maxScore = 100;
    let subjectName = subjectRaw;
    
    const match = subjectRaw.match(/(.+?)\s*\(\s*(\d+)/);
    if (match) {
       subjectName = match[1].trim();
       maxScore = Number(match[2]);
    }

    colMappings[i] = {
      testId: currentTest,
      subjectName,
      maxScore
    };
  }

  const parsedRecords = [];

  studentRows.forEach((row, index) => {
    if (!row || row.length === 0 || !row.some(c => c !== '')) return;

    const studentName = row[studentColIdx] ? row[studentColIdx].toString().trim() : null;
    if (!studentName) return; 
    
    const record = {
      studentName,
      tests: {}
    };

    Object.keys(colMappings).forEach(colIdxStr => {
      const colIdx = parseInt(colIdxStr, 10);
      const mapping = colMappings[colIdx];
      
      let rawVal = row[colIdx];
      let score = (rawVal === undefined || rawVal === null || rawVal === '' || rawVal.toString().toUpperCase() === 'AB') ? 0 : Number(rawVal);
      if (isNaN(score)) score = 0;

      if (!record.tests[mapping.testId]) {
         record.tests[mapping.testId] = { subjects: {} };
      }

      record.tests[mapping.testId].subjects[mapping.subjectName] = {
        score: score,
        maxScore: mapping.maxScore
      };
    });

    parsedRecords.push(record);
  });

  return parsedRecords;
};

try {
  const buf = fs.readFileSync('test_data.xlsx.xlsx');
  const workbook = XLSX.read(buf, { type: 'buffer' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  
  const rawGrid = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
  
  const parsedRecords = normalizeDataGrid(rawGrid);
  
  console.log(`Total students parsed: ${parsedRecords.length}`);
  
  const shashanth = parsedRecords.find(r => r.studentName.toUpperCase().includes('SHASHANTH'));
  if (shashanth) {
     console.log("=== SHASHANTH'S PARSED DATA ===");
     console.log(JSON.stringify(shashanth, null, 2));
     
     // Test with just Shashanth
     console.log("\n=== SHASHANTH'S ANALYTICS ===");
     const analytics = computeAnalytics([shashanth]);
     console.log(JSON.stringify(analytics.subjectAnalysisByType, null, 2));
  } else {
     console.log("Could not find G.Shashanth in the parsed data.");
  }

} catch (e) {
  console.error("Error reading file:", e);
}
