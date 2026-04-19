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
  if (!grid || grid.length < 3) return [];

  // Filter out completely empty rows
  const cleanGrid = grid.filter(row => row.some(cell => cell !== null && cell !== undefined && cell !== ''));
  if (cleanGrid.length < 3) return [];

  const row0 = cleanGrid[0];
  const row1 = cleanGrid[1];
  const studentRows = cleanGrid.slice(2); // Process all remaining rows as students

  // Parse Col Mapping
  // Format: colMappings[colIndex] = { testId, subjectName, maxScore }
  const colMappings = {};
  let currentTest = 'Unknown Test';

  for (let i = 1; i < row1.length; i++) {
    // If row0 has a value, it's a new merged Test Header
    if (row0[i] && typeof row0[i] === 'string' && row0[i].trim() !== '') {
      currentTest = row0[i].trim();
    }
    
    const subjectRaw = row1[i] ? row1[i].toString().trim() : '';
    if (!subjectRaw) continue; // Skip entirely empty columns
    
    // Ignore pre-calculated "TOTAL" columns in Excel sheets since we natively calculate it
    if (subjectRaw.toUpperCase().includes('TOTAL')) continue;

    // Extract dynamic total using regex (e.g. "Math (50)" -> 50)
    let maxScore = 100; // default assumption
    let subjectName = subjectRaw;
    
    const match = subjectRaw.match(/(.+?)\s*\((\d+)\)/);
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
    const studentName = row[0] ? row[0].toString().trim() : `Student_${index + 1}`;
    
    const record = {
      studentName,
      tests: {} // { "TEST 1": { subjects: { "Math": { score, maxScore } } } }
    };

    Object.keys(colMappings).forEach(colIdxStr => {
      const colIdx = parseInt(colIdxStr, 10);
      const mapping = colMappings[colIdx];
      
      let rawVal = row[colIdx];
      let score = (rawVal === undefined || rawVal === null || rawVal === '') ? 0 : Number(rawVal);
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
