const calculateAverages = () => {
    const scores = [
      1275, 1211, 1336, 1253, 1395, 1135, 1295, 1363, 1184, 1411, 1237, 1154, 1367, 1274, 1337, 1206, 1312, 1222, 1440, 1117
    ];
    
    const sumScores = scores.reduce((a, b) => a + b, 0); // 25524
    
    // Scenario 1: Everything is 100
    const maxStrict100 = 1800 * 20; // 36000
    console.log("If everything defaults to 100: " + ((sumScores / maxStrict100) * 100).toFixed(2));
    
    // Scenario 2: What gives 74.58%?
    const targetMax = sumScores / 0.7458;
    console.log("Max Score needed for 74.58%: " + targetMax);
    console.log("Target Max per student: " + (targetMax / 20));
    
    // Scenario 3: Average of student percentages
    // If every subject is 100
    let avgOfAvgs100 = 0;
    scores.forEach(s => avgOfAvgs100 += (s / 1800) * 100);
    console.log("Avg of Avgs (all 100): " + (avgOfAvgs100 / 20).toFixed(2));
    
    // Scenario 4: What if 1 subject was missed?
}
calculateAverages();
