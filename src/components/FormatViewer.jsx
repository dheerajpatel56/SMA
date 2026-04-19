import React from 'react';
import { FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';

const FormatViewer = ({ onClose }) => {
  return (
    <div className="format-viewer card glass animate-fade-in" style={{ maxWidth: '900px', margin: '2rem auto' }}>
      <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="text-accent" size={24} />
          <h2 style={{ color: 'var(--text-primary)' }}>Expected Data Format</h2>
        </div>
        <button onClick={onClose} className="btn btn-secondary">Close Viewer</button>
      </div>

      <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--accent-light)', borderRadius: 'var(--radius)' }}>
        <p style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: 'var(--accent-hover)' }}>
          <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            Please organize your Excel file using a hierarchical header. 
            Row 1 defines the Test names. Row 2 defines the Subjects and Total Marks inside parentheses, e.g. <code>Math (50)</code>.
          </span>
        </p>
      </div>

      <div className="table-container" style={{ marginBottom: '2rem' }}>
        <table style={{ borderCollapse: 'collapse', textAlign: 'center' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid var(--border)' }}></th>
              <th colSpan="3" style={{ border: '1px solid var(--border)', background: 'var(--accent-light)' }}>TEST_1</th>
              <th colSpan="3" style={{ border: '1px solid var(--border)', background: '#dbeafe' }}>TEST_2</th>
            </tr>
            <tr>
              <th style={{ border: '1px solid var(--border)' }}>Student Name</th>
              <th style={{ border: '1px solid var(--border)' }}>Math (100)</th>
              <th style={{ border: '1px solid var(--border)' }}>Physics (50)</th>
              <th style={{ border: '1px solid var(--border)', background: '#f8fafc', color: 'var(--text-secondary)' }}>TOTAL</th>
              <th style={{ border: '1px solid var(--border)' }}>Math (100)</th>
              <th style={{ border: '1px solid var(--border)' }}>Physics (50)</th>
              <th style={{ border: '1px solid var(--border)', background: '#f8fafc', color: 'var(--text-secondary)' }}>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ border: '1px solid var(--border)' }}>John Doe</td>
              <td style={{ border: '1px solid var(--border)' }}>85</td>
              <td style={{ border: '1px solid var(--border)' }}>40</td>
              <td style={{ border: '1px solid var(--border)', background: '#f8fafc', color: 'var(--text-secondary)' }}>125</td>
              <td style={{ border: '1px solid var(--border)' }}>92</td>
              <td style={{ border: '1px solid var(--border)' }}>38</td>
              <td style={{ border: '1px solid var(--border)', background: '#f8fafc', color: 'var(--text-secondary)' }}>130</td>
            </tr>
            <tr>
              <td style={{ border: '1px solid var(--border)' }}>Jane Smith</td>
              <td style={{ border: '1px solid var(--border)' }}>92</td>
              <td style={{ border: '1px solid var(--border)' }}>48</td>
              <td style={{ border: '1px solid var(--border)', background: '#f8fafc', color: 'var(--text-secondary)' }}>140</td>
              <td style={{ border: '1px solid var(--border)' }}>88</td>
              <td style={{ border: '1px solid var(--border)' }}>42</td>
              <td style={{ border: '1px solid var(--border)', background: '#f8fafc', color: 'var(--text-secondary)' }}>130</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex-col gap-4">
        <h3 style={{ fontSize: '1rem' }}>Key Rules:</h3>
        <ul style={{ listStylePosition: 'inside', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-success" /> <strong>Test Header (Row 1):</strong> Ensure Test names span above their subject columns.</li>
          <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-success" /> <strong>Subject Header (Row 2):</strong> Write subject names. Append max score in brackets, like <code>Math (50)</code>. Default is 100.</li>
          <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-success" /> Empty cells dynamically map to 0 score.</li>
        </ul>
      </div>

    </div>
  );
};

export default FormatViewer;
