import { computeAnalytics } from './src/utils/analyticsEngine.js';

const normalizeDataGrid = (grid) => {
  if (!grid || grid.length < 3) return [];
  const cleanGrid = grid.filter(row => row.some(cell => cell !== null && cell !== undefined && cell !== ''));
  if (cleanGrid.length < 3) return [];

  const row0 = cleanGrid[0];
  const row1 = cleanGrid[1];
  const studentRows = cleanGrid.slice(2);

  const colMappings = {};
  let currentTest = 'Unknown Test';

  for (let i = 1; i < row1.length; i++) {
    if (row0[i] && typeof row0[i] === 'string' && row0[i].trim() !== '') {
      currentTest = row0[i].trim();
    }
    
    const subjectRaw = row1[i] ? row1[i].toString().trim() : '';
    if (!subjectRaw) continue; 
    
    if (subjectRaw.toUpperCase().includes('TOTAL')) continue;

    let maxScore = 100;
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
    const studentName = row[0] ? row[0].toString().trim() : 'Student_' + (index + 1);
    const record = { studentName, tests: {} };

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

const rawText = `STUDENT NAME	TEST_1									TEST_2									TEST_3			TEST_4				TEST_5							TEST_6			
	MATH (100)	PHYSICS (100)	CHEMISTRY (100)	ENGLISH (50)	TOTAL	MATH (100)	PHYSICS (100)	CHEMISTRY (100)	BIOLOGY (75)	TOTAL	MATH (100)	PHYSICS (100)	TOTAL	MATH (100)	ENGLISH (50)	CHEMISTRY (100)	TOTAL	BIOLOGY (75)	PHYSICS (100)	ENGLISH (50)	MATH (100)	CHEMISTRY (100)	TOTAL
Arun Sharma	76	82	78	38	274	81	79	75	58	293	84	79	163	78	38	82	198	62	84	41	79	81	160
Priya Singh	72	75	74	35	256	78	76	72	55	281	79	75	154	75	36	78	189	59	79	39	76	78	154
Vikram Patel	79	88	81	40	288	84	85	78	61	308	87	86	173	81	41	84	206	65	87	42	82	85	167
Neha Kumar	75	80	77	37	269	80	78	74	57	289	82	78	160	77	37	80	194	61	82	40	78	80	158
Arjun Verma	83	91	85	42	301	88	89	82	64	323	90	88	178	85	43	88	216	68	90	44	86	89	175
Divya Gupta	68	70	69	33	240	73	71	70	52	266	75	71	146	70	33	72	175	54	75	36	71	72	143
Rohan Rao	77	83	79	39	278	82	81	76	59	298	85	80	165	79	39	83	201	63	85	41	81	83	164
Ananya Nair	81	87	84	41	293	86	85	81	63	315	88	84	172	84	42	87	213	67	88	43	85	87	172
Kunal Joshi	70	74	72	35	251	76	74	71	54	275	78	73	151	73	36	75	184	57	78	38	74	76	150
Radhika Reddy	84	90	86	43	303	89	88	83	65	325	91	89	180	87	44	89	220	69	91	45	88	90	178
Sanjay Kumar	74	79	76	37	266	79	77	73	56	285	81	76	157	76	37	79	192	60	81	40	77	79	156
Pooja Verma	69	72	71	34	246	74	72	70	53	269	76	72	148	71	34	73	178	55	76	37	72	73	145
Amit Singh	82	89	83	41	295	87	87	80	62	316	89	86	175	83	42	86	211	66	89	43	84	88	172
Shreya Patel	76	81	78	38	273	81	79	75	58	293	84	79	163	78	38	82	198	62	84	41	79	81	160
Nikhil Rao	80	86	82	40	288	85	84	79	61	309	87	85	172	82	40	85	207	64	87	42	83	85	168
Isha Joshi	71	76	73	35	255	77	75	72	55	279	80	76	156	74	36	77	187	58	80	39	75	77	152
Rahul Kumar	78	84	80	39	281	83	82	77	60	302	86	81	167	80	40	84	204	64	86	42	82	84	166
Sneha Verma	73	78	75	36	262	78	76	73	56	283	80	75	155	75	36	79	190	59	80	39	76	78	154
Varun Singh	85	92	87	44	308	90	91	85	66	332	93	91	184	88	45	91	224	71	93	46	90	92	182
Anjali Patel	67	69	68	32	236	72	70	69	51	262	74	70	144	69	32	71	172	53	74	35	70	71	141`;

const grid = rawText.split('\n').map(row => row.split('\t'));
const parsedData = normalizeDataGrid(grid);

const analytics = computeAnalytics(parsedData);
console.log('--- DASHBOARD ANALYTICS OUTPUT ---');
console.log('Total Students: ' + analytics.totalStudents);
console.log('Class Average: ' + analytics.classAverage.toFixed(2) + '%');
console.log('Pass Rate: ' + analytics.passRate.toFixed(2) + '%');
console.log('Weakest Subject: ' + analytics.classWeakestTopic);

console.log('\n--- SUBJECT DIFFICULTIES ---');
Object.entries(analytics.subjectDifficulties).forEach(([sub, obj]) => {
   console.log('- ' + sub + ': ' + obj.average.toFixed(2) + '% Avg (Diff. Score: ' + obj.difficultyScore.toFixed(2) + ')');
});

console.log('\n--- TOP PERFORMERS ---');
analytics.topPerformers.forEach((p, idx) => {
   console.log('- #' + (idx+1) + ' ' + p.studentName + ': ' + p.percentage.toFixed(2) + '% (' + p.totalScore + ' total)');
});
