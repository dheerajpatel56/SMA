import React from 'react';
import { AlertCircle } from 'lucide-react';

const SubjectsTab = ({ subjectDifficulties }) => {
  if (!subjectDifficulties || Object.keys(subjectDifficulties).length === 0) {
     return <p>No subject data calculated.</p>;
  }

  const getHeatmapColor = (difficulty) => {
    // difficulty is 0 to 100 (100 is hardest, meaning 0% score)
    if (difficulty > 70) return '#fecaca'; // Red for hard
    if (difficulty > 40) return '#fef08a'; // Yellow for medium
    return '#bbf7d0'; // Green for easy
  };

  const getDifficultyLabel = (difficulty) => {
     if (difficulty > 70) return <span className="badge badge-danger">Hard</span>;
     if (difficulty > 40) return <span className="badge badge-warning">Medium</span>;
     return <span className="badge badge-success">Easy</span>;
  }

  return (
    <div className="animate-fade-in flex-col gap-8">
      
      <div className="card glass" style={{ background: 'rgba(255,255,255, 0.4)' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Subject Difficulty Heatmap</h2>
        <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={18} />
          Difficulty is calculated out of the explicitly provided Maximum Marks per subject. Higher difficulty means students struggled more.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {Object.entries(subjectDifficulties).map(([subject, stat]) => (
           <div 
             key={subject} 
             className="card flex-col justify-between" 
             style={{ 
               background: getHeatmapColor(stat.difficultyScore),
               border: '1px solid rgba(0,0,0,0.05)',
               transition: 'transform 0.2s ease',
             }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
           >
              <div>
                 <div className="flex items-center justify-between" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.5rem', color: '#0f172a', fontWeight: 600 }}>{subject}</h3>
                    <div className="flex items-center gap-2">
                       <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{stat.difficultyScore.toFixed(0)}</span>
                       {getDifficultyLabel(stat.difficultyScore)}
                    </div>
                 </div>
                 <p style={{ fontSize: '1rem', color: 'rgba(15, 23, 42, 0.8)' }}>Class Avg: {stat.average.toFixed(1)}%</p>
              </div>
           </div>
        ))}
      </div>
    </div>
  );
};

export default SubjectsTab;
