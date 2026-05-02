import React, { useState, useRef } from 'react';
import { UploadCloud, FileJson, AlertTriangle } from 'lucide-react';
import FormatViewer from './FormatViewer';
import { parseCSV, parseExcel } from '../utils/parserModule';
import { computeAnalytics } from '../utils/analyticsEngine';
import { saveSession } from '../utils/storageModule';

import { exportTemplate } from '../utils/exportModule';

const UploadScreen = ({ onUploadSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showFormat, setShowFormat] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const processFile = async (file) => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      let parsedData;
      const fileExt = file.name.split('.').pop().toLowerCase();
      
      if (fileExt === 'csv') {
        parsedData = await parseCSV(file);
      } else if (fileExt === 'xlsx' || fileExt === 'xls') {
        parsedData = await parseExcel(file);
      } else {
        throw new Error('Unsupported file format. Please upload CSV or Excel.');
      }

      const analytics = computeAnalytics(parsedData);
      const sessionId = saveSession(file.name, parsedData, analytics);
      
      onUploadSuccess({ id: sessionId, parsedData, analytics, fileName: file.name });
    } catch (err) {
      setError(err.message || "Failed to parse file. Please ensure it matches the required format.");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 animate-fade-in" style={{ minHeight: '80vh', gap: '2rem' }}>
      
      <div style={{ textAlign: 'center', maxWidth: '600px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--accent)' }}>Statistics Analyzer</h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>Upload student test data to generate advanced analytics, heatmaps, and performance trends.</p>
      </div>

      <div className="flex gap-4">
        <button onClick={() => exportTemplate()} className="btn btn-primary" style={{ background: '#10b981' }}>
          <FileJson size={18} />
          Download Sample Template
        </button>
        <button onClick={() => setShowFormat(!showFormat)} className="btn btn-secondary">
          <FileJson size={18} />
          {showFormat ? "Hide Format Viewer" : "View Data Format Requirements"}
        </button>
      </div>

      {showFormat && <FormatViewer onClose={() => setShowFormat(false)} />}

      {!showFormat && (
        <div 
          className={`glass-panel p-8 flex flex-col items-center justify-center`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          style={{ 
            width: '100%', 
            maxWidth: '600px', 
            minHeight: '300px',
            border: dragActive ? '2px dashed var(--accent)' : '2px dashed var(--border)',
            backgroundColor: dragActive ? 'var(--accent-light)' : 'var(--surface)',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            padding: '3rem'
          }}
          onClick={() => fileInputRef.current.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={(e) => processFile(e.target.files[0])} 
            accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
            style={{ display: 'none' }}
          />

          <UploadCloud size={64} style={{ color: dragActive ? 'var(--accent)' : 'var(--text-secondary)', marginBottom: '1.5rem' }} />
          
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
            {loading ? "Processing Data..." : "Drag & Drop your file here"}
          </h3>
          <p style={{ color: 'var(--text-secondary)' }}>or click to browse (CSV, XLSX)</p>
          
          {error && (
            <div style={{ marginTop: '2rem', padding: '1rem', background: '#fee2e2', color: '#991b1b', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={20} />
              <span>{error}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UploadScreen;
