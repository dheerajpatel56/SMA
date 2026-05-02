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

  // Apply high-contrast class for export
  element.classList.add('js-pdf-exporting');
  
  // Temporarily reduce root font-size to scale down all rem units (fonts, paddings, gaps)
  // so that the content fits better onto a single A4 page
  const originalHtmlFontSize = document.documentElement.style.fontSize;
  document.documentElement.style.fontSize = '12px';
  
  // Ensure we are at the top to avoid offset bugs in html2canvas
  const originalScrollPos = window.scrollY;
  window.scrollTo(0, 0);

  try {
    const canvas = await html2canvas(element, {
      scale: 3, // High density for professional print quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff', // Force solid background
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight
    });
    
    // Remove the export class immediately after capture
    element.classList.remove('js-pdf-exporting');
    document.documentElement.style.fontSize = originalHtmlFontSize;
    window.scrollTo(0, originalScrollPos);

    const imgData = canvas.toDataURL('image/png'); // Use PNG for lossless high-contrast rendering
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'px',
      format: 'a4'
    });

    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    
    const pageProps = pdf.internal.pageSize;
    const pdfPageWidth = pageProps.getWidth();
    const pdfPageHeight = (imgHeight * pdfPageWidth) / imgWidth;
    
    const a4PageHeight = pageProps.getHeight();
    let totalPages = Math.ceil(imgHeight / ((imgWidth * a4PageHeight) / pdfPageWidth));

    for (let i = 0; i < totalPages; i++) {
        if (i > 0) pdf.addPage();
        
        pdf.addImage(
            imgData, 
            'PNG', 
            0, 
            - (i * a4PageHeight), 
            pdfPageWidth, 
            pdfPageHeight,
            undefined,
            'FAST'
        );
    }

    pdf.save(filename);
  } catch (error) {
    element.classList.remove('js-pdf-exporting');
    document.documentElement.style.fontSize = originalHtmlFontSize;
    window.scrollTo(0, originalScrollPos);
    console.error("PDF generation failed", error);
    alert("Failed to generate PDF. See console for details.");
  }
};

export const exportTemplate = () => {
  const wb = XLSX.utils.book_new();
  
  // Create sample data matching the exact required format
  const templateData = [
    ["", "SAMPLE TEST 1", "", "", "", "SAMPLE TEST 2", "", "", ""],
    ["STUDENTS", "MATHS", "PHY", "CHE", "TOTAL", "MATHS", "PHY", "CHE", "TOTAL"],
    ["MAX MARKS", 40, 20, 20, 80, 40, 20, 20, 80],
    ["Student A", 35, 18, 15, 68, 38, 19, 17, 74],
    ["Student B", 20, 10, 12, 42, "AB", 11, 14, 25],
    ["Student C", 40, 20, 20, 80, 39, 18, 19, 76]
  ];

  const ws = XLSX.utils.aoa_to_sheet(templateData);
  
  // Add some column width formatting to make it look nice
  ws['!cols'] = [
    { wch: 20 }, // Student names column
    { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, // Test 1
    { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }  // Test 2
  ];

  XLSX.utils.book_append_sheet(wb, ws, "Template");
  XLSX.writeFile(wb, "Student_Marks_Template.xlsx");
};
