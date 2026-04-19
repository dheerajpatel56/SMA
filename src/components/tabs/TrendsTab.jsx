import React from 'react';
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

const TrendsTab = ({ trends }) => {
  if (!trends || trends.length === 0) return <p>No trends available.</p>;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
           font: { family: 'Inter', size: 14 }
        }
      },
      title: {
        display: false,
      },
      tooltip: {
         backgroundColor: 'rgba(15, 23, 42, 0.9)',
         padding: 12,
         titleFont: { family: 'Inter', size: 14 },
         bodyFont: { family: 'Inter', size: 13 },
         callbacks: {
            label: function(context) {
               return ` Average: ${context.parsed.y.toFixed(2)}%`;
            }
         }
      }
    },
    scales: {
       y: {
          min: 0,
          max: 100,
          grid: {
             color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
             font: { family: 'Inter' }
          }
       },
       x: {
          grid: {
             display: false
          },
          ticks: {
             font: { family: 'Inter' }
          }
       }
    }
  };

  const data = {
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
        pointRadius: 6,
        pointHoverRadius: 8
      },
    ],
  };

  return (
    <div className="animate-fade-in flex-col gap-6" style={{ height: '100%', minHeight: '500px' }}>
      <div className="card" style={{ marginBottom: '1rem' }}>
         <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Performance Trends Over Time</h2>
         <p style={{ color: 'var(--text-secondary)' }}>This chart visualizes the class average percentage across different tests to identify aggregate improvement or decline.</p>
      </div>
      
      <div className="card flex-1" style={{ position: 'relative', minHeight: '400px' }}>
        <Line options={options} data={data} />
      </div>
    </div>
  );
};

export default TrendsTab;
