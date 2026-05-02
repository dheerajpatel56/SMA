import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TrendingUp, Activity, BarChart3 } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const TrendsTab = ({ analytics }) => {
  const { trends, subjectTrends } = analytics;

  if (!trends || trends.length === 0) return <p>No trends available.</p>;

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { font: { family: 'Inter', size: 12 } }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 12,
        titleFont: { family: 'Inter', size: 14 },
        bodyFont: { family: 'Inter', size: 13 },
      }
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        grid: { color: 'rgba(0, 0, 0, 0.05)' },
        ticks: { font: { family: 'Inter' } }
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Inter' } }
      }
    }
  };

  const baseOptionsMarks = {
    ...baseOptions,
    scales: {
      ...baseOptions.scales,
      y: {
        beginAtZero: true,
        // Let it auto-scale max based on marks
        grid: { color: 'rgba(0, 0, 0, 0.05)' },
        ticks: { font: { family: 'Inter' } }
      }
    }
  };

  const classAvgData = useMemo(() => ({
    labels: trends.map(t => t.testId),
    datasets: [
      {
        fill: true,
        label: 'Overall Class Average',
        data: trends.map(t => t.average),
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        tension: 0.4,
        pointBackgroundColor: '#4f46e5',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  }), [trends]);

  const classAvgDataMarks = useMemo(() => ({
    labels: trends.map(t => t.testId),
    datasets: [
      {
        fill: true,
        label: 'Overall Class Average (Marks)',
        data: trends.map(t => t.score),
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        tension: 0.4,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  }), [trends]);

  const subjectTrendData = useMemo(() => {
    if (!subjectTrends) return null;
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    return {
      labels: trends.map(t => t.testId),
      datasets: Object.entries(subjectTrends).map(([subject, data], idx) => ({
        label: subject,
        data: data.map(d => d.average),
        borderColor: colors[idx % colors.length],
        backgroundColor: 'transparent',
        tension: 0.3,
        pointRadius: 4,
        borderWidth: 2,
      }))
    };
  }, [subjectTrends, trends]);

  const subjectTrendDataMarks = useMemo(() => {
    if (!subjectTrends) return null;
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    return {
      labels: trends.map(t => t.testId),
      datasets: Object.entries(subjectTrends).map(([subject, data], idx) => ({
        label: subject,
        data: data.map(d => d.score),
        borderColor: colors[idx % colors.length],
        backgroundColor: 'transparent',
        tension: 0.3,
        pointRadius: 4,
        borderWidth: 2,
        borderDash: [5, 5],
      }))
    };
  }, [subjectTrends, trends]);

  return (
    <div className="animate-fade-in flex-col gap-8">
      
      {/* Header Info */}
      <div className="card glass-panel" style={{ background: 'rgba(255,255,255,0.4)' }}>
        <div className="flex items-center gap-3" style={{ marginBottom: '0.5rem' }}>
          <TrendingUp className="text-accent" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Performance Trends & Insights</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)' }}>Track how the class is evolving across different subjects and test cycles.</p>
      </div>

      {/* Grid for Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        
        {/* Main Class Average Trend (%) */}
        <div className="card" style={{ padding: '2rem' }}>
          <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem' }}>
            <Activity className="text-accent" size={20} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Overall Class Progress (%)</h3>
          </div>
          <div style={{ height: '350px' }}>
            <Line data={classAvgData} options={baseOptions} />
          </div>
        </div>

        {/* Main Class Average Trend (Marks) */}
        <div className="card" style={{ padding: '2rem' }}>
          <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem' }}>
            <Activity className="text-accent" size={20} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Overall Class Progress (Marks)</h3>
          </div>
          <div style={{ height: '350px' }}>
            <Line data={classAvgDataMarks} options={baseOptionsMarks} />
          </div>
        </div>

        {/* Subject Trends (%) */}
        <div className="card" style={{ padding: '2rem' }}>
          <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem' }}>
            <BarChart3 className="text-accent" size={20} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Subject-Wise Breakdown (%)</h3>
          </div>
          <div style={{ height: '400px' }}>
            <Line data={subjectTrendData} options={baseOptions} />
          </div>
        </div>

        {/* Subject Trends (Marks) */}
        <div className="card" style={{ padding: '2rem' }}>
          <div className="flex items-center gap-2" style={{ marginBottom: '1.5rem' }}>
            <BarChart3 className="text-accent" size={20} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Subject-Wise Breakdown (Marks)</h3>
          </div>
          <div style={{ height: '400px' }}>
            <Line data={subjectTrendDataMarks} options={baseOptionsMarks} />
          </div>
        </div>

      </div>

    </div>
  );
};

export default TrendsTab;
