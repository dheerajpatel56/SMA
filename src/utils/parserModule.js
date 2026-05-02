import Papa from 'papaparse';
import * as XLSX from 'xlsx';

/**
 * Normalizes a 2D array grid into structured format.
 * Expected Hierarchical Grid:
 * Row 0: [ "", "TEST 1", "", "TEST 2" ] (Blank for spanned columns)
 * Row 1: [ "Student", "Math (50)", "Physics (100)", "Math (50)" ]
 * Rows 2-N: [ "John Doe", 40, 80, 48 ]
 */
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
    // Fallback if no student keyword found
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
    
    // If row0 has a value, it's a new merged Test Header
    if (row0[i] && typeof row0[i] === 'string' && row0[i].trim() !== '') {
      currentTest = row0[i].trim();
    }
    
    const subjectRaw = row1[i] ? row1[i].toString().replace(/\s+/g, ' ').trim() : '';
    if (!subjectRaw || subjectRaw.length < 2) continue; // Skip empty/tiny columns (like S.NO)
    if (subjectRaw.toUpperCase().includes('S.NO')) continue;
    if (subjectRaw.toUpperCase().includes('S>NO')) continue;
    if (subjectRaw.toUpperCase().includes('S NO')) continue;

    // Extract dynamic total using regex - improved to handle "(40 M)" or "(100)"
    let maxScore = 100;
    let subjectName = subjectRaw;
    
    // Match anything before ( and digits after (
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
    // Skip empty rows
    if (!row || row.length === 0 || !row.some(c => c !== '')) return;

    const studentName = row[studentColIdx] ? row[studentColIdx].toString().trim() : null;
    if (!studentName) return; // Skip if no name found in that row
    
    const record = {
      studentName,
      tests: {}
    };

    Object.keys(colMappings).forEach(colIdxStr => {
      const colIdx = parseInt(colIdxStr, 10);
      const mapping = colMappings[colIdx];
      
      let rawVal = row[colIdx];
      // Handle "AB" (Absent) or empty as 0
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

export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: false, // Parse as 2D array to handle hierarchical rows
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const structured = normalizeDataGrid(results.data);
          resolve(structured);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error)
    });
  });
};

export const parseExcel = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Output as 2D array
        const rawGrid = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
        const structured = normalizeDataGrid(rawGrid);
        resolve(structured);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};
