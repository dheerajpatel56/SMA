import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const exportToCSV = (analyticsData) => {
  // We will export a summary for CSV
  const dataToExport = [
    { Metric: 'Class Average', Value: `${analyticsData.classAverage.toFixed(2)}%` },
    { Metric: 'Total Students', Value: analyticsData.totalStudents },
    { Metric: 'Pass Rate', Value: `${analyticsData.passRate.toFixed(2)}%` },
    { Metric: 'Weakest Subject', Value: analyticsData.classWeakestTopic }
  ];

  // Add top performers
  analyticsData.topPerformers.forEach((p, idx) => {
    dataToExport.push({ Metric: `Top Performer ${idx + 1}`, Value: p.studentName, Percentage: `${p.percentage.toFixed(2)}%` });
  });

  const csv = Papa.unparse(dataToExport);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `statistics_summary_${new Date().getTime()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToExcel = (parsedData, analytics) => {
  // Create a new workbook
  const wb = XLSX.utils.book_new();

  // Sheet 1: Summary Statistics
  const summaryData = [
    { Metric: 'Class Average', Value: `${analytics.classAverage.toFixed(2)}%` },
    { Metric: 'Total Students', Value: analytics.totalStudents },
    { Metric: 'Pass Rate', Value: `${analytics.passRate.toFixed(2)}%` },
    { Metric: 'Weakest Subject', Value: analytics.classWeakestTopic }
  ];
  const wsSummary = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, "Overview");

  // Sheet 2: Top Performers
  const topPerformers = analytics.topPerformers.map(p => ({
     Name: p.studentName,
     Score: p.totalScore,
     Percentage: `${p.percentage.toFixed(2)}%`
  }));
  const wsTop = XLSX.utils.json_to_sheet(topPerformers);
  XLSX.utils.book_append_sheet(wb, wsTop, "Top Performers");

  // Sheet 3: Raw parsed data flattened
  const flatData = [];
  parsedData.forEach(row => {
     let base = { Student: row.studentName };
     Object.entries(row.tests).forEach(([testId, testData]) => {
         Object.entries(testData.subjects).forEach(([subject, stats]) => {
             base[`${testId} - ${subject}`] = stats.score;
         });
     });
     flatData.push(base);
  });
  
  if (flatData.length > 0) {
     const wsData = XLSX.utils.json_to_sheet(flatData);
     XLSX.utils.book_append_sheet(wb, wsData, "Raw Data");
  }

  // Export
  XLSX.writeFile(wb, `statistics_export_${new Date().getTime()}.xlsx`);
};

export const exportToPDF = async (elementId, filename = 'report.pdf') => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const canvas = await html2canvas(element, {
      scale: 2, 
      useCORS: true,
      logging: false
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(filename);
  } catch (error) {
    console.error("PDF generation failed", error);
    alert("Failed to generate PDF. See console for details.");
  }
};
