export const computeAnalytics = (records) => {
  if (!records || records.length === 0) return null;

  let totalScoreSum = 0;
  let maxScoreSum = 0;
  const allStudents = new Set();
  
  const testAverages = {};
  const subjectStats = {}; 
  
  // Track individual student aggregate AND subject-level performance
  const studentTotals = {}; 

  records.forEach(record => {
    allStudents.add(record.studentName);
    
    if (!studentTotals[record.studentName]) {
      studentTotals[record.studentName] = { score: 0, max: 0, subjects: {} };
    }
    
    Object.entries(record.tests).forEach(([testId, testData]) => {
      if (!testAverages[testId]) {
        testAverages[testId] = { score: 0, max: 0, recordCount: 0 };
      }

      let testScore = 0;
      let testMax = 0;

      Object.entries(testData.subjects).forEach(([subjectName, stats]) => {
         // Global Subject Tracking
         if (!subjectStats[subjectName]) {
            subjectStats[subjectName] = { score: 0, max: 0 };
         }
         subjectStats[subjectName].score += stats.score;
         subjectStats[subjectName].max += stats.maxScore;

         // Student Subject Tracking
         if (!studentTotals[record.studentName].subjects[subjectName]) {
            studentTotals[record.studentName].subjects[subjectName] = { score: 0, max: 0 };
         }
         studentTotals[record.studentName].subjects[subjectName].score += stats.score;
         studentTotals[record.studentName].subjects[subjectName].max += stats.maxScore;

         testScore += stats.score;
         testMax += stats.maxScore;
      });

      testAverages[testId].score += testScore;
      testAverages[testId].max += testMax;
      testAverages[testId].recordCount += 1;

      totalScoreSum += testScore;
      maxScoreSum += testMax;

      studentTotals[record.studentName].score += testScore;
      studentTotals[record.studentName].max += testMax;
    });
  });

  const passThreshold = 0.4;
  let passCount = 0;
  
  // Compute student weakest SUBJECT (renamed generically)
  Object.values(studentTotals).forEach(st => {
    if (st.max > 0 && (st.score / st.max) >= passThreshold) {
      passCount++;
    }
    
    let weakestTopic = null;
    let weakestAvg = 100;
    
    let strongestTopic = null;
    let strongestAvg = -1;
    
    Object.entries(st.subjects).forEach(([subjKey, stats]) => {
       if (stats.max > 0) {
          const avg = (stats.score / stats.max) * 100;
          if (avg < weakestAvg) {
             weakestAvg = avg;
             weakestTopic = subjKey;
          }
          if (avg > strongestAvg) {
             strongestAvg = avg;
             strongestTopic = subjKey;
          }
       }
    });
    st.weakestTopic = weakestTopic || 'N/A';
    st.strongestTopic = strongestTopic || 'N/A';
  });

  const classAverage = maxScoreSum > 0 ? (totalScoreSum / maxScoreSum) * 100 : 0;
  const passRate = allStudents.size > 0 ? (passCount / allStudents.size) * 100 : 0;

  // Process subject difficulties
  const subjectDifficulties = {};
  let classWeakestTopic = null;
  let highestDifficultyScore = -1;

  Object.entries(subjectStats).forEach(([subjectName, stats]) => {
     const avg = stats.max > 0 ? (stats.score / stats.max) * 100 : 0;
     const difficultyScore = 100 - avg;
     
     subjectDifficulties[subjectName] = {
       average: avg,
       difficultyScore: difficultyScore
     };

     if (difficultyScore > highestDifficultyScore) {
        highestDifficultyScore = difficultyScore;
        classWeakestTopic = subjectName;
     }
  });

  const trends = Object.keys(testAverages).map(testId => {
    return {
      testId,
      average: testAverages[testId].max > 0 ? (testAverages[testId].score / testAverages[testId].max) * 100 : 0
    };
  });
  trends.sort((a, b) => a.testId.localeCompare(b.testId, undefined, {numeric: true}));

  const topPerformers = Object.entries(studentTotals)
    .map(([studentName, stats]) => ({
      studentName,
      strongestSubject: stats.strongestTopic,
      weakestSubject: stats.weakestTopic,
      percentage: stats.max > 0 ? (stats.score / stats.max) * 100 : 0,
      totalScore: stats.score
    }))
    .sort((a, b) => b.percentage - a.percentage);

  return {
    classAverage,
    passRate,
    totalStudents: allStudents.size,
    topPerformers,
    subjectDifficulties,
    classWeakestTopic,
    trends,
    studentTotals
  };
};
