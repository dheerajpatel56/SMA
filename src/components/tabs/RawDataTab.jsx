import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const RawDataTab = ({ parsedData }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 20;

  if (!parsedData || parsedData.length === 0) return <p>No raw data to display.</p>;

  // Convert nested structured data back into flat columns for tabular display
  const flatData = [];
  const columnHeaders = new Set();

  parsedData.forEach(row => {
     let base = { Student: row.studentName };
     Object.entries(row.tests).forEach(([testId, testData]) => {
         Object.entries(testData.subjects).forEach(([subject, stats]) => {
             const key = `${testId} - ${subject} (${stats.maxScore})`;
             base[key] = stats.score;
             columnHeaders.add(key);
         });
     });
     flatData.push(base);
  });

  const columns = ['Student', ...Array.from(columnHeaders)];

  const totalPages = Math.ceil(flatData.length / rowsPerPage);
  const currentData = flatData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  return (
    <div className="animate-fade-in card flex-col" style={{ minHeight: '600px' }}>
       <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>Raw Data Viewer</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Showing {flatData.length} records</p>
          </div>
          
          <div className="flex items-center gap-4">
             <button 
               className="btn btn-secondary" 
               disabled={currentPage === 1}
               onClick={() => setCurrentPage(p => p - 1)}
               style={{ padding: '0.25rem 0.5rem' }}
             >
                <ChevronLeft size={16} /> Prev
             </button>
             <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Page {currentPage} of {totalPages}</span>
             <button 
               className="btn btn-secondary" 
               disabled={currentPage === totalPages}
               onClick={() => setCurrentPage(p => p + 1)}
               style={{ padding: '0.25rem 0.5rem' }}
             >
                Next <ChevronRight size={16} />
             </button>
          </div>
       </div>

       <div className="table-container" style={{ flex: 1, overflowY: 'auto' }}>
         <table style={{ whiteSpace: 'nowrap' }}>
            <thead>
               <tr>
                  {columns.map(col => (
                     <th key={col}>{col}</th>
                  ))}
               </tr>
            </thead>
            <tbody>
               {currentData.map((row, idx) => (
                  <tr key={idx}>
                     {columns.map(col => (
                        <td key={col}>{row[col] !== undefined ? row[col] : '-'}</td>
                     ))}
                  </tr>
               ))}
            </tbody>
         </table>
       </div>
    </div>
  );
};

export default RawDataTab;
