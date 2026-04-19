import React, { useState, useEffect, useRef } from 'react';
import { FileText, Download, TrendingUp, BarChart2, Users, TableProperties, Trash2, Printer, ChevronLeft } from 'lucide-react';
import OverviewTab from './tabs/OverviewTab';
import StudentsTab from './tabs/StudentsTab';
import SubjectsTab from './tabs/SubjectsTab';
import TrendsTab from './tabs/TrendsTab';
import RawDataTab from './tabs/RawDataTab';
import { exportToCSV, exportToExcel, exportToPDF } from '../utils/exportModule';
import { saveToDB } from '../utils/dbModule';
import { Cloud, CheckCircle } from 'lucide-react';

const DashboardLayout = ({ session, onBack, onSessionDelete }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(session.isRemote || false);
  const pdfRef = useRef(null);

  if (!session) return null;

  const { parsedData, analytics, fileName } = session;

  const handleSaveToCloud = async () => {
    setIsSaving(true);
    try {
      await saveToDB(fileName, parsedData, analytics);
      setIsSaved(true);
    } catch (e) {
      alert("Failed to save to Cloud. Check if server is running.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = (type) => {
    setExportMenuOpen(false);
    if (type === 'csv') exportToCSV(analytics);
    if (type === 'excel') exportToExcel(parsedData, analytics);
    if (type === 'pdf') exportToPDF('dashboard-pdf-content', `report_${fileName}.pdf`);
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
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <header className="glass" style={{ padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', zIndex: 10 }}>
          <div>
            <h1 style={{ fontSize: '1.25rem' }}>Analysis: {fileName}</h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Generated on: {new Date(session.uploadDate || session.timestamp).toLocaleString()}</p>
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
            {activeTab === 'overview' && <OverviewTab analytics={analytics} />}
            {activeTab === 'students' && <StudentsTab parsedData={parsedData} analytics={analytics} />}
            {activeTab === 'subjects' && <SubjectsTab subjectDifficulties={analytics.subjectDifficulties} />}
            {activeTab === 'trends' && <TrendsTab trends={analytics.trends} />}
            {activeTab === 'raw' && <RawDataTab parsedData={parsedData} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
