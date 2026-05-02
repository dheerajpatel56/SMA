import React, { useState, useEffect, useRef, useMemo } from 'react';
import { FileText, Download, TrendingUp, BarChart2, Users, TableProperties, Trash2, Printer, ChevronLeft } from 'lucide-react';
import OverviewTab from './tabs/OverviewTab';
import StudentsTab from './tabs/StudentsTab';
import SubjectsTab from './tabs/SubjectsTab';
import TrendsTab from './tabs/TrendsTab';
import RawDataTab from './tabs/RawDataTab';
import { exportToCSV, exportToExcel, exportToPDF } from '../utils/exportModule';
import { saveToDB } from '../utils/dbModule';
import { Cloud, CheckCircle } from 'lucide-react';
import { computeAnalytics } from '../utils/analyticsEngine';

const DashboardLayout = ({ session, onBack, onSessionDelete }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(session.isRemote || false);
  const [isExporting, setIsExporting] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('ALL');
  const [unselectedTests, setUnselectedTests] = useState(new Set());
  const [testFilterOpen, setTestFilterOpen] = useState(false);
  const pdfRef = useRef(null);

  const { parsedData, fileName } = session;

  const allTestIds = useMemo(() => {
    const ids = new Set();
    parsedData.forEach(r => Object.keys(r.tests || {}).forEach(t => ids.add(t)));
    return Array.from(ids).sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
  }, [parsedData]);

  const currentAnalytics = useMemo(() => {
    let filteredRecords = parsedData;
    if (selectedStudent !== 'ALL') {
      filteredRecords = parsedData.filter(r => r.studentName === selectedStudent);
      if (filteredRecords.length === 0) filteredRecords = parsedData;
    }

    if (unselectedTests.size > 0) {
      filteredRecords = filteredRecords.map(r => {
        const newTests = {};
        Object.keys(r.tests || {}).forEach(testId => {
          if (!unselectedTests.has(testId)) {
            newTests[testId] = r.tests[testId];
          }
        });
        return { ...r, tests: newTests };
      });
    }

    return computeAnalytics(filteredRecords);
  }, [session, selectedStudent, parsedData, unselectedTests]);

  const handleSaveToCloud = async () => {
    setIsSaving(true);
    try {
      await saveToDB(fileName, parsedData, session.analytics);
      setIsSaved(true);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
    } catch (e) {
      alert("Failed to save to Cloud. Check if server is running.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async (type) => {
    setExportMenuOpen(false);
    if (type === 'csv') exportToCSV(currentAnalytics);
    if (type === 'excel') exportToExcel(parsedData, currentAnalytics);
    if (type === 'pdf') {
      setIsExporting(true);
      await exportToPDF('dashboard-pdf-content', `report_${fileName}_${selectedStudent.replace(/[^a-z0-9]/gi, '_')}.pdf`);
      setIsExporting(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <BarChart2 size={18} /> },
    { id: 'students', label: 'Students', icon: <Users size={18} /> },
    { id: 'subjects', label: 'Subject Heatmap', icon: <FileText size={18} /> },
    { id: 'trends', label: 'Trends', icon: <TrendingUp size={18} /> },
    { id: 'raw', label: 'Raw Data', icon: <TableProperties size={18} /> },
  ];

  return (
    <div className="flex animate-fade-in" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Sidebar */}
      <div className="glass" style={{ width: '250px', p: '0', display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border)' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--accent)', fontWeight: 700 }}>StatAnalyzer</h2>
          <div className="flex items-center gap-2">
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Status: {session.isRemote ? 'Cloud' : 'Local'}</p>
          </div>
        </div>
        
        <div style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '1rem', textTransform: 'uppercase' }}>Navigation</p>
          <nav className="flex-col gap-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius)',
                  border: 'none',
                  background: activeTab === tab.id ? 'var(--accent-light)' : 'transparent',
                  color: activeTab === tab.id ? 'var(--accent-hover)' : 'var(--text-primary)',
                  fontWeight: activeTab === tab.id ? 600 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  textAlign: 'left'
                }}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ marginTop: 'auto', padding: '1.5rem', borderTop: '1px solid var(--border)' }}>
          <button onClick={onBack} className="btn btn-secondary w-full" style={{ width: '100%', marginBottom: '1rem' }}>
            <ChevronLeft size={16} /> Home
          </button>
          <button onClick={() => onSessionDelete(session.id || session._id, session.isRemote)} className="btn btn-secondary w-full" style={{ width: '100%', color: 'var(--danger)', borderColor: '#fca5a5' }}>
            <Trash2 size={16} /> Delete Cache
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
        
        {/* PDF Export Loader Overlay */}
        {isExporting && (
           <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.8)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
              <div className="flex-col items-center gap-4">
                 <div style={{ width: '50px', height: '50px', border: '5px solid #e2e8f0', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                 <p style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1.25rem' }}>Generating High-Res PDF...</p>
                 <p style={{ color: 'var(--text-secondary)' }}>This may take a few seconds for high quality rendering.</p>
              </div>
           </div>
        )}

        {/* Header */}
        <header className="glass" style={{ padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', zIndex: 10, position: 'relative' }}>
          
          {/* Success Notification Toast */}
          {showSuccessToast && (
            <div className="animate-fade-in" style={{ position: 'absolute', top: 'calc(100% + 1rem)', right: '2rem', background: 'var(--success)', color: 'white', padding: '0.75rem 1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', display: 'flex', alignItems: 'center', gap: '0.5rem', zIndex: 100 }}>
              <CheckCircle size={18} />
              <span style={{ fontWeight: 600 }}>Saved to Cloud Database Successfully!</span>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
             <div>
               <h1 style={{ fontSize: '1.25rem' }}>Analysis: {fileName}</h1>
               <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Generated on: {new Date(session.uploadDate || session.timestamp).toLocaleString()}</p>
             </div>
             
             {/* Dynamic Data Viewer Selector */}
             <div className="flex items-center gap-2" style={{ paddingLeft: '2rem', borderLeft: '1px solid var(--border)' }}>
               <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>View Data As:</label>
               <select 
                 value={selectedStudent} 
                 onChange={e => setSelectedStudent(e.target.value)}
                 style={{ padding: '0.4rem 1rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface-solid)', cursor: 'pointer', fontWeight: 500 }}
               >
                 <option value="ALL">Class Average (All Students)</option>
                 {parsedData.map((r, idx) => (
                    <option key={idx + r.studentName} value={r.studentName}>{r.studentName}</option>
                 ))}
               </select>
             </div>

             {/* Dynamic Test Filter Selector */}
             <div className="flex items-center gap-2" style={{ paddingLeft: '1rem', position: 'relative' }}>
               <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Tests:</label>
               <button 
                 onClick={() => setTestFilterOpen(!testFilterOpen)}
                 style={{ padding: '0.4rem 1rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface-solid)', cursor: 'pointer', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}
               >
                 {allTestIds.length - unselectedTests.size} / {allTestIds.length} Selected
               </button>

               {testFilterOpen && (
                 <div className="glass-panel" style={{ position: 'absolute', top: 'calc(100% + 0.5rem)', left: '0', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem', width: '500px', zIndex: 100, maxHeight: '400px', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' }}>
                   <div style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Filter Tests</span>
                     <button 
                       onClick={() => unselectedTests.size === 0 ? setUnselectedTests(new Set(allTestIds)) : setUnselectedTests(new Set())} 
                       style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}
                     >
                       {unselectedTests.size === 0 ? 'Deselect All' : 'Select All'}
                     </button>
                   </div>
                   
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                     {allTestIds.map(testId => (
                       <label key={testId} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.8rem', padding: '0.4rem 0.75rem', background: !unselectedTests.has(testId) ? 'var(--accent-light)' : 'var(--surface)', border: `1px solid ${!unselectedTests.has(testId) ? 'var(--accent)' : 'var(--border)'}`, borderRadius: '20px', transition: 'all 0.2s', whiteSpace: 'nowrap' }}>
                         <input 
                           type="checkbox" 
                           checked={!unselectedTests.has(testId)}
                           onChange={(e) => {
                             const newSet = new Set(unselectedTests);
                             if (e.target.checked) newSet.delete(testId);
                             else newSet.add(testId);
                             setUnselectedTests(newSet);
                           }}
                           style={{ cursor: 'pointer', margin: 0 }}
                         />
                         <span style={{ fontWeight: !unselectedTests.has(testId) ? 600 : 500, color: !unselectedTests.has(testId) ? 'var(--accent-hover)' : 'inherit' }}>{testId}</span>
                       </label>
                     ))}
                   </div>
                 </div>
               )}
             </div>
          </div>
          
          <div className="flex items-center gap-4">
            {!isSaved ? (
              <button 
                onClick={handleSaveToCloud} 
                disabled={isSaving}
                className="btn btn-secondary" 
                style={{ color: 'var(--accent)', borderColor: 'var(--accent-light)' }}
              >
                {isSaving ? 'Saving...' : <><Cloud size={16} /> Save to Cloud</>}
              </button>
            ) : !session.isRemote && (
              <div className="flex items-center gap-2" style={{ color: 'var(--success)', fontWeight: 600, fontSize: '0.875rem' }}>
                <CheckCircle size={16} /> Synced to Database
              </div>
            )}

            <div style={{ position: 'relative' }}>
              <button onClick={() => setExportMenuOpen(!exportMenuOpen)} className="btn btn-primary">
                Export Report <Download size={16} />
              </button>
              
              {exportMenuOpen && (
                <div className="glass-panel" style={{ position: 'absolute', right: 0, top: 'calc(100% + 0.5rem)', padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', minWidth: '150px' }}>
                  <button onClick={() => handleExport('csv')} className="btn btn-secondary" style={{ border: 'none', justifyContent: 'flex-start' }}>CSV Summary</button>
                  <button onClick={() => handleExport('excel')} className="btn btn-secondary" style={{ border: 'none', justifyContent: 'flex-start' }}>Full Excel Workbook</button>
                  <button onClick={() => handleExport('pdf')} className="btn btn-secondary" style={{ border: 'none', justifyContent: 'flex-start' }}>PDF Report <Printer size={16}/></button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Tab Content Container */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '2rem', backgroundColor: 'var(--bg)' }}>
          <div id="dashboard-pdf-content" ref={pdfRef}>
            {activeTab === 'overview' && <OverviewTab analytics={currentAnalytics} />}
            {activeTab === 'students' && <StudentsTab parsedData={parsedData} analytics={currentAnalytics} />}
            {activeTab === 'subjects' && <SubjectsTab subjectDifficulties={currentAnalytics.subjectDifficulties} subjectAnalysisByType={currentAnalytics.subjectAnalysisByType} />}
            {activeTab === 'trends' && <TrendsTab analytics={currentAnalytics} />}
            {activeTab === 'raw' && <RawDataTab parsedData={parsedData} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
