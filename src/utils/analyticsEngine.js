const getTestType = (testId) => {
  // Remove trailing numbers, underscores, and spaces to group similar tests
  return testId.replace(/[-_ ]?\d+$/, '').trim().toUpperCase() || 'GENERAL';
};

export const computeAnalytics = (records) => {
  if (!records || records.length === 0) return null;

  let totalScoreSum = 0;
  let maxScoreSum = 0;
  const allStudents = new Set();
  
  const testAverages = {};
  const subjectStats = {}; 
  const subjectTypeStats = {}; // { subject: { type: { score: 0, max: 0 } } }
  
  // Track individual student aggregate AND subject-level performance
  const studentTotals = {}; 

  records.forEach(record => {
    allStudents.add(record.studentName);
    
    if (!studentTotals[record.studentName]) {
      studentTotals[record.studentName] = { score: 0, max: 0, subjects: {} };
    }
    
    Object.entries(record.tests).forEach(([testId, testData]) => {
      const testType = getTestType(testId);

      if (!testAverages[testId]) {
        testAverages[testId] = { score: 0, max: 0, recordCount: 0 };
      }

      let testScore = 0;
      let testMax = 0;

      Object.entries(testData.subjects).forEach(([subjectName, stats]) => {
         // Global Subject Tracking
         if (!subjectStats[subjectName]) {
            subjectStats[subjectName] = { score: 0, max: 0, count: 0 };
         }
         subjectStats[subjectName].score += stats.score;
         subjectStats[subjectName].max += stats.maxScore;
         subjectStats[subjectName].count += 1;

         // Subject + Test Type Tracking
         if (!subjectTypeStats[subjectName]) {
            subjectTypeStats[subjectName] = {};
         }
         if (!subjectTypeStats[subjectName][testType]) {
            subjectTypeStats[subjectName][testType] = { score: 0, max: 0, count: 0 };
         }
         subjectTypeStats[subjectName][testType].score += stats.score;
         subjectTypeStats[subjectName][testType].max += stats.maxScore;
         subjectTypeStats[subjectName][testType].count += 1;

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
  
  // Compute student weakest SUBJECT
  Object.values(studentTotals).forEach(st => {
    if (st.max > 0 && (st.score / st.max) >= passThreshold) {
      passCount++;
    }
    
    let weakestTopic = null;
    let weakestAvg = 101;
    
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
    st.weakestTopicAverage = weakestTopic ? weakestAvg : 0;
    st.strongestTopicAverage = strongestTopic ? strongestAvg : 0;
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
       score: stats.count > 0 ? stats.score / stats.count : 0,
       max: stats.count > 0 ? stats.max / stats.count : 0,
       difficultyScore: difficultyScore
     };

     if (difficultyScore > highestDifficultyScore) {
        highestDifficultyScore = difficultyScore;
        // Strip any trailing formatting/parenthesis from the subject name
        const cleanName = subjectName.split('(')[0].trim();
        classWeakestTopic = `${cleanName} (${avg.toFixed(1)}%)`;
     }
  });

  // Finalize subject type stats (averages)
  const subjectAnalysisByType = {};
  Object.entries(subjectTypeStats).forEach(([subject, types]) => {
    subjectAnalysisByType[subject] = {};
    Object.entries(types).forEach(([type, stats]) => {
      subjectAnalysisByType[subject][type] = {
        percentage: stats.max > 0 ? (stats.score / stats.max) * 100 : 0,
        score: stats.count > 0 ? stats.score / stats.count : 0,
        max: stats.count > 0 ? stats.max / stats.count : 0
      };
    });
  });

  // Calculate Subject Trends and Pass Rate Trends
  const subjectTrends = {}; // { subject: [{ testId, average }] }
  const passTrendMap = {}; // { testId: { passed: 0, total: 0 } }
  const subTrendTemp = {}; // { subject: { testId: { score: 0, max: 0 } } }

  records.forEach(record => {
    Object.entries(record.tests).forEach(([testId, testData]) => {
      if (!passTrendMap[testId]) passTrendMap[testId] = { passed: 0, total: 0 };
      passTrendMap[testId].total++;

      let testScore = 0;
      let testMax = 0;

      Object.entries(testData.subjects).forEach(([subjectName, stats]) => {
        testScore += stats.score;
        testMax += stats.maxScore;

        if (!subTrendTemp[subjectName]) subTrendTemp[subjectName] = {};
        if (!subTrendTemp[subjectName][testId]) subTrendTemp[subjectName][testId] = { score: 0, max: 0 };
        subTrendTemp[subjectName][testId].score += stats.score;
        subTrendTemp[subjectName][testId].max += stats.maxScore;
      });

      if (testMax > 0 && (testScore / testMax) >= passThreshold) {
        passTrendMap[testId].passed++;
      }
    });
  });

  Object.entries(subTrendTemp).forEach(([subject, tests]) => {
    subjectTrends[subject] = Object.entries(tests).map(([testId, stats]) => {
      const recordCount = testAverages[testId] ? testAverages[testId].recordCount : 1;
      return {
        testId,
        average: stats.max > 0 ? (stats.score / stats.max) * 100 : 0,
        score: recordCount > 0 ? stats.score / recordCount : stats.score,
        max: recordCount > 0 ? stats.max / recordCount : stats.max
      };
    }).sort((a, b) => a.testId.localeCompare(b.testId, undefined, {numeric: true}));
  });

  const passRateTrends = Object.entries(passTrendMap).map(([testId, stats]) => ({
    testId,
    passRate: stats.total > 0 ? (stats.passed / stats.total) * 100 : 0
  })).sort((a, b) => a.testId.localeCompare(b.testId, undefined, {numeric: true}));

  const trends = Object.keys(testAverages).map(testId => {
    return {
      testId,
      average: testAverages[testId].max > 0 ? (testAverages[testId].score / testAverages[testId].max) * 100 : 0,
      score: testAverages[testId].recordCount > 0 ? testAverages[testId].score / testAverages[testId].recordCount : testAverages[testId].score,
      max: testAverages[testId].recordCount > 0 ? testAverages[testId].max / testAverages[testId].recordCount : testAverages[testId].max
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
    subjectAnalysisByType,
    subjectTrends,
    passRateTrends,
    classWeakestTopic,
    trends,
    studentTotals
  };
};
