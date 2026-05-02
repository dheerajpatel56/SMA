import React, { useState, useMemo } from 'react';
import { Search, UserCircle, BookOpen, AlertCircle } from 'lucide-react';

const StudentsTab = ({ parsedData, analytics }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const studentList = useMemo(() => {
    return Object.entries(analytics.studentTotals).map(([name, data]) => ({
      name,
      percentage: data.max > 0 ? (data.score / data.max) * 100 : 0
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [analytics]);

  const filteredStudents = studentList.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const studentDetailedData = useMemo(() => {
    if (!selectedStudent) return null;
    return parsedData.find(d => d.studentName === selectedStudent);
  }, [selectedStudent, parsedData]);

  const studentStats = selectedStudent ? analytics.studentTotals[selectedStudent] : null;

  return (
    <div className="flex animate-fade-in" style={{ gap: '2rem', minHeight: '600px' }}>
      
      {/* Left List Pane */}
      <div className="card glass-panel hide-in-pdf" style={{ width: '300px', display: 'flex', flexDirection: 'column', padding: '1rem', height: '100%' }}>
        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Search students..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>

        <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {filteredStudents.map(student => (
            <button
              key={student.name}
              onClick={() => setSelectedStudent(student.name)}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '0.75rem 1rem', borderRadius: 'var(--radius)', border: 'none',
                background: selectedStudent === student.name ? 'var(--accent)' : 'transparent',
                color: selectedStudent === student.name ? 'white' : 'var(--text-primary)',
                textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s',
                fontWeight: 500
              }}
            >
              <span>{student.name}</span>
              <span className={`badge ${selectedStudent === student.name ? '' : (student.percentage >= 40 ? 'badge-success' : 'badge-danger')}`} style={selectedStudent === student.name ? {background: 'rgba(255,255,255,0.2)'} : {}}>
                {student.percentage.toFixed(0)}%
              </span>
            </button>
          ))}
          {filteredStudents.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '2rem' }}>No records found.</p>}
        </div>
      </div>

      {/* Right Detail Pane */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedStudent && studentDetailedData ? (
          <div className="card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', background: '#ffffff', padding: '2rem' }}>
             
             {/* Header */}
             <div className="flex items-center justify-between" style={{ paddingBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                <div className="flex items-center gap-4">
                  <UserCircle size={48} className="text-accent" />
                  <div>
                    <h2 style={{ fontSize: '1.5rem' }}>{selectedStudent}</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Performance Details per Test</p>
                  </div>
                </div>
             </div>

             {/* Weakest Subject Alert */}
             {studentStats?.weakestTopic && (
               <div style={{ background: '#fee2e2', borderRadius: 'var(--radius)', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid #fecaca' }}>
                  <div style={{ background: '#f87171', color: 'white', padding: '0.5rem', borderRadius: '50%' }}>
                     <AlertCircle size={20} />
                  </div>
                  <div>
                     <p style={{ fontSize: '0.875rem', color: '#991b1b', fontWeight: 600, textTransform: 'uppercase' }}>Focus Area (Weakest Subject)</p>
                     <p style={{ color: '#7f1d1d', fontSize: '1.125rem' }}>
                       {studentStats.weakestTopic} <span style={{ fontWeight: 'bold' }}>({studentStats.weakestTopicAverage !== undefined ? studentStats.weakestTopicAverage.toFixed(1) : 'N/A'}%)</span>
                     </p>
                  </div>
               </div>
             )}

             {/* Test Breakdown */}
             <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {Object.entries(studentDetailedData.tests).map(([testId, testData]) => (
                   <div key={testId} style={{ background: '#ffffff', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                      <div style={{ background: 'var(--accent-light)', padding: '0.5rem 1rem', borderBottom: '1px solid var(--border)' }}>
                         <h3 style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: 600, margin: 0 }}>TEST: {testId}</h3>
                      </div>
                      
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.75rem' }}>
                         <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                               <th style={{ padding: '0.4rem 0.75rem', fontWeight: 600 }}>Subject</th>
                               <th style={{ padding: '0.4rem 0.75rem', fontWeight: 600 }}>Score / Max</th>
                               <th style={{ padding: '0.4rem 0.75rem', fontWeight: 600, textAlign: 'right' }}>%</th>
                            </tr>
                         </thead>
                         <tbody>
                            {Object.entries(testData.subjects).map(([subject, stats], index) => {
                               const isLast = index === Object.entries(testData.subjects).length - 1;
                               return (
                                 <tr key={subject} style={{ borderBottom: isLast ? 'none' : '1px solid var(--border)', background: index % 2 === 0 ? '#ffffff' : '#f8fafc' }}>
                                    <td style={{ padding: '0.4rem 0.75rem', fontWeight: 500 }}>{subject}</td>
                                    <td style={{ padding: '0.4rem 0.75rem', color: 'var(--text-secondary)' }}>
                                        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{stats.score}</span> / {stats.maxScore}
                                    </td>
                                    <td style={{ padding: '0.4rem 0.75rem', textAlign: 'right' }}>
                                       <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>
                                          {stats.maxScore > 0 ? ((stats.score / stats.maxScore) * 100).toFixed(0) : 0}%
                                       </span>
                                    </td>
                                 </tr>
                               );
                            })}
                         </tbody>
                      </table>
                   </div>
                ))}
             </div>
          </div>
        ) : (
          <div className="card flex items-center justify-center flex-col gap-4 text-center" style={{ height: '100%', background: 'transparent', border: '1px dashed var(--border)' }}>
             <UserCircle size={64} style={{ color: 'var(--border)' }} />
             <h3 style={{ color: 'var(--text-secondary)' }}>Select a student to view their detailed report card.</h3>
          </div>
        )}
      </div>

    </div>
  );
};

export default StudentsTab;
