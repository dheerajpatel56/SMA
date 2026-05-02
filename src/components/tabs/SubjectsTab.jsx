import React, { useMemo } from 'react';
import { AlertCircle, BarChart3, Layers } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const SubjectsTab = ({ subjectDifficulties, subjectAnalysisByType }) => {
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

  // Calculate global max marks for dynamic Y-axis scaling
  const globalMaxMarks = useMemo(() => {
    let maxVal = 0;
    if (!subjectAnalysisByType) return 100;
    Object.values(subjectAnalysisByType).forEach(subTypes => {
      Object.values(subTypes).forEach(data => {
        if (data.max > maxVal) maxVal = data.max;
      });
    });
    return maxVal || 100;
  }, [subjectAnalysisByType]);

  // Prepare chart data for Subject Type Analysis
  const typeChartData = useMemo(() => {
    if (!subjectAnalysisByType) return null;
    
    const subjects = Object.keys(subjectAnalysisByType);
    const types = new Set();
    subjects.forEach(s => {
      Object.keys(subjectAnalysisByType[s]).forEach(t => types.add(t));
    });
    
    const typeList = Array.from(types);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    
    const datasets = typeList.map((type, idx) => ({
      label: type,
      data: subjects.map(s => subjectAnalysisByType[s][type]?.score || 0),
      backgroundColor: colors[idx % colors.length],
      borderRadius: 4,
    }));

    return {
      labels: subjects,
      datasets
    };
  }, [subjectAnalysisByType]);

  const typeChartDataPercentage = useMemo(() => {
    if (!subjectAnalysisByType) return null;
    
    const subjects = Object.keys(subjectAnalysisByType);
    const types = new Set();
    subjects.forEach(s => {
      Object.keys(subjectAnalysisByType[s]).forEach(t => types.add(t));
    });
    
    const typeList = Array.from(types);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    
    const datasets = typeList.map((type, idx) => ({
      label: type,
      data: subjects.map(s => subjectAnalysisByType[s][type]?.percentage || 0),
      backgroundColor: colors[idx % colors.length],
      borderRadius: 4,
    }));

    return {
      labels: subjects,
      datasets
    };
  }, [subjectAnalysisByType]);

  const typeChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: (context) => {
            const subject = context.label;
            const type = context.dataset.label;
            const val = subjectAnalysisByType[subject][type];
            return `${type}: ${Number(val.score).toFixed(1)} / ${Number(val.max).toFixed(1)} (${val.percentage.toFixed(1)}%)`;
          }
        }
      }
    },
    scales: {
      y: { 
        beginAtZero: true, 
        max: globalMaxMarks,
        title: { display: true, text: 'Average Marks Obtained' },
        grid: { color: 'rgba(0,0,0,0.05)' }
      },
      x: { title: { display: true, text: 'Subjects & Totals' } }
    }
  };

  const typeChartOptionsPercentage = {
    ...typeChartOptions,
    plugins: {
      ...typeChartOptions.plugins,
      tooltip: {
        callbacks: {
          label: (context) => {
            const subject = context.label;
            const type = context.dataset.label;
            const val = subjectAnalysisByType[subject][type];
            return `${type}: ${val.percentage.toFixed(1)}%`;
          }
        }
      }
    },
    scales: {
      ...typeChartOptions.scales,
      y: { 
        beginAtZero: true, 
        max: 100,
        title: { display: true, text: 'Average Percentage (%)' },
        grid: { color: 'rgba(0,0,0,0.05)' }
      }
    }
  };

  return (
    <div className="animate-fade-in flex-col gap-8">
      
      <div className="card glass" style={{ background: 'rgba(255,255,255, 0.4)' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Layers className="text-accent" /> Subject Difficulty Heatmap
        </h2>
        <p style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={18} />
          Percentages reflect relative mastery. Difficulty Index: 100 - Average %.
        </p>
      </div>

      {/* Heatmap Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {Object.entries(subjectDifficulties).map(([subject, stat]) => (
           <div 
             key={subject} 
             className="card flex-col justify-between" 
             style={{ 
               background: getHeatmapColor(stat.difficultyScore),
               border: '1px solid rgba(0,0,0,0.05)',
               transition: 'transform 0.2s ease',
               padding: '1.5rem'
             }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
           >
              <div>
                 <div className="flex items-center justify-between" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.25rem', color: '#0f172a', fontWeight: 600 }}>{subject}</h3>
                    <div className="flex items-center gap-2">
                       <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{stat.average.toFixed(0)}%</span>
                       {getDifficultyLabel(stat.difficultyScore)}
                    </div>
                 </div>
                 <p style={{ fontSize: '1rem', color: 'rgba(15, 23, 42, 0.7)', fontWeight: 500 }}>
                   Avg Performance: {Number(stat.score).toFixed(1)} / {Number(stat.max).toFixed(1)}
                 </p>
              </div>
           </div>
        ))}
      </div>

      {/* Subject Wise Analysis by Test Type */}
      {typeChartData && typeChartData.datasets.length > 0 && (
        <div className="card" style={{ padding: '2rem', background: 'var(--surface-solid)' }}>
          <div className="flex items-center gap-2" style={{ marginBottom: '2rem' }}>
            <BarChart3 className="text-accent" />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Subject Performance Comparison (Marks)</h2>
          </div>
          
          <div style={{ height: '400px', width: '100%', marginBottom: '2rem' }}>
            <Bar data={typeChartData} options={typeChartOptions} />
          </div>

          <div className="flex items-center gap-2" style={{ marginBottom: '2rem', marginTop: '3rem' }}>
            <BarChart3 className="text-accent" />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Subject Performance Comparison (%)</h2>
          </div>
          
          <div style={{ height: '400px', width: '100%', marginBottom: '2rem' }}>
            <Bar data={typeChartDataPercentage} options={typeChartOptionsPercentage} />
          </div>

          <div className="table-container">
            <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', fontWeight: 600 }}>Detailed Marks Breakdown</h3>
            <table>
              <thead>
                <tr>
                  <th>Subject / Total</th>
                  {typeChartData.datasets.map(ds => <th key={ds.label} style={{ textAlign: 'center' }}>{ds.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {typeChartData.labels.map(subject => (
                  <tr key={subject}>
                    <td style={{ fontWeight: 600 }}>{subject}</td>
                    {typeChartData.datasets.map(ds => {
                      const val = subjectAnalysisByType[subject][ds.label];
                      return (
                        <td key={ds.label} style={{ textAlign: 'center' }}>
                          {val !== undefined ? (
                            <div className="flex-col items-center" style={{ gap: '2px' }}>
                              <span style={{ 
                                color: val.percentage < 40 ? '#ef4444' : val.percentage > 75 ? '#10b981' : 'inherit',
                                fontWeight: val.percentage < 40 || val.percentage > 75 ? 700 : 600,
                                fontSize: '1rem'
                              }}>
                                {Number(val.score).toFixed(1)} / {Number(val.max).toFixed(1)}
                              </span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                ({val.percentage.toFixed(1)}%)
                              </span>
                            </div>
                          ) : '-'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectsTab;
