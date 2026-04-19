import React, { useMemo } from 'react';
import { Target, Users, Award, TrendingUp, AlertCircle, Download, BookOpen, PieChart } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import Papa from 'papaparse';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const StatCard = ({ title, value, icon, subtitle }) => (
  <div className="card flex items-center justify-between" style={{ padding: '1.5rem', background: 'var(--surface-solid)' }}>
    <div>
      <h3 style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.5rem', fontWeight: 600 }}>{title}</h3>
      <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</p>
      {subtitle && <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{subtitle}</p>}
    </div>
    <div style={{ padding: '1rem', background: 'var(--accent-light)', color: 'var(--accent)', borderRadius: 'var(--radius)' }}>
      {icon}
    </div>
  </div>
);

const OverviewTab = ({ analytics }) => {
  if (!analytics) return null;

  const chartData = useMemo(() => {
    if (!analytics.trends) return null;
    return {
      labels: analytics.trends.map(t => t.testId),
      datasets: [
        {
          label: 'Class Average',
          data: analytics.trends.map(t => t.average),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.15)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#3b82f6',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
        }
      ]
    };
  }, [analytics]);

  const subjectBarData = useMemo(() => {
    if (!analytics.subjectDifficulties) return null;
    const labels = Object.keys(analytics.subjectDifficulties);
    const data = Object.values(analytics.subjectDifficulties).map(s => s.average);
    return {
      labels,
      datasets: [
        {
          label: 'Subject Class Average (%)',
          data,
          backgroundColor: '#3b82f6',
          borderRadius: 6
        }
      ]
    };
  }, [analytics]);

  const passRateData = useMemo(() => {
    if (analytics.passRate === undefined) return null;
    const passed = Math.round((analytics.passRate / 100) * analytics.totalStudents);
    const failed = analytics.totalStudents - passed;
    return {
      labels: ['Passed', 'Needs Help'],
      datasets: [
        {
          data: [passed, failed],
          backgroundColor: ['#10b981', '#ef4444'],
          borderWidth: 0,
          hoverOffset: 4
        }
      ]
    };
  }, [analytics]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Avg: ${context.parsed.y.toFixed(1)}%`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: { color: 'rgba(0,0,0,0.05)' }
      },
      x: {
        grid: { display: false }
      }
    }
  };

  const handleExportCSV = () => {
    if (!analytics || !analytics.studentTotals) return;
    
    const csvData = Object.entries(analytics.studentTotals).map(([name, data]) => {
       return {
          "Student Name": name,
          "Total Points Scored": data.score,
          "Maximum Possible Points": data.max,
          "Overall Percentage": data.max > 0 ? ((data.score/data.max)*100).toFixed(2) + '%' : '0%',
          "Strongest Subject": data.strongestTopic,
          "Weakest Subject": data.weakestTopic
       };
    });

    const csvContent = Papa.unparse(csvData);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'Class_Analytics_Export.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="animate-fade-in flex-col gap-8">
      
      {/* Top Value Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <StatCard 
          title="Class Average" 
          value={`${analytics.classAverage.toFixed(1)}%`} 
          icon={<Target size={28} />} 
          subtitle="Across all subjects and exams"
        />
        <StatCard 
          title="Pass Rate" 
          value={`${analytics.passRate.toFixed(1)}%`} 
          icon={<TrendingUp size={28} />} 
          subtitle="Based on passing mark > 40%"
        />
        <StatCard 
           title="Weakest Subject" 
           value={analytics.classWeakestTopic || 'N/A'}
           icon={<AlertCircle size={28} />} 
           subtitle="Subject needing most attention"
        />
        <StatCard 
          title="Total Students" 
          value={analytics.totalStudents} 
          icon={<Users size={28} />} 
          subtitle="Unique identified students"
        />
      </div>

      {/* Main Container */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
        
        {/* Growth Analytics Chart */}
        {chartData && chartData.labels.length > 0 && (
          <div className="card" style={{ flex: 1, padding: '1.5rem', background: 'var(--surface-solid)' }}>
            <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem' }}>
              <TrendingUp className="text-accent" />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Performance Timeline</h3>
            </div>
            <div style={{ height: '320px', width: '100%' }}>
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>
        )}

        {/* Secondary Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
           {/* Subject Averages Bar Chart */}
           {subjectBarData && (
             <div className="card" style={{ flex: 1, padding: '1.5rem', background: 'var(--surface-solid)' }}>
                <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem' }}>
                  <BookOpen className="text-accent" />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Subject Averages</h3>
                </div>
                <div style={{ height: '280px', width: '100%' }}>
                  <Bar data={subjectBarData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100 } } }} />
                </div>
             </div>
           )}

           {/* Pass/Fail Doughnut Chart */}
           {passRateData && (
             <div className="card" style={{ flex: 1, padding: '1.5rem', background: 'var(--surface-solid)' }}>
                <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem' }}>
                  <PieChart className="text-accent" />
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Pass Distribution</h3>
                </div>
                <div style={{ height: '280px', width: '100%', position: 'relative' }}>
                  <Doughnut data={passRateData} options={{ responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { position: 'bottom' } } }} />
                  <div style={{ position: 'absolute', top: '44%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                     <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{analytics.passRate.toFixed(0)}%</span>
                     <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Pass Rate</p>
                  </div>
                </div>
             </div>
           )}
        </div>

        {/* Top Performers */}
        <div className="card" style={{ flex: 1 }}>
          <div className="flex items-center justify-between" style={{ marginBottom: '1.5rem' }}>
            <div className="flex items-center gap-2">
              <Users className="text-accent" />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Student Overview</h3>
            </div>
            
            <button 
                onClick={handleExportCSV}
                className="btn animate-fade-in flex items-center gap-2" 
                style={{ background: 'var(--accent)', color: 'white', padding: '0.4rem 1rem', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer', fontSize: '0.875rem' }}
            >
               <Download size={16} /> Export CSV
            </button>
          </div>
          
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '40%' }}>Student Name</th>
                  <th style={{ width: '30%', textAlign: 'center' }}>Strongest Subject</th>
                  <th style={{ width: '30%', textAlign: 'center' }}>Weakest Subject</th>
                </tr>
              </thead>
              <tbody>
                {analytics.topPerformers.map((student, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 500 }}>{student.studentName}</td>
                    <td style={{ textAlign: 'center' }}>
                       <span className="badge badge-accent">{student.strongestSubject}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                       <span className="badge" style={{ background: '#fee2e2', color: '#991b1b', border: '1px solid #fca5a5' }}>{student.weakestSubject}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {analytics.topPerformers.length === 0 && (
             <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>No performance data available.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default OverviewTab;
