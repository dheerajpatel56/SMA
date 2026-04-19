import React, { useState, useEffect, useCallback } from 'react';
import UploadScreen from './components/UploadScreen';
import DashboardLayout from './components/DashboardLayout';
import { getSessionsList, loadSession, deleteSession } from './utils/storageModule';
import { getDBAnalyses, loadFromDB, deleteFromDB } from './utils/dbModule';
import { History, FileText, ChevronRight, Cloud, Database, Trash2 } from 'lucide-react';

function App() {
  const [currentSession, setCurrentSession] = useState(null);
  const [recentSessions, setRecentSessions] = useState([]);
  const [cloudRecords, setCloudRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = useCallback(async () => {
    setRecentSessions(getSessionsList());
    const dbData = await getDBAnalyses();
    setCloudRecords(dbData);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleUploadSuccess = (session) => {
    setCurrentSession(session);
    refreshData();
  };

  const handleLoadSession = (id) => {
    const session = loadSession(id);
    if (session) {
      setCurrentSession(session);
    } else {
      alert("Session could not be loaded. It might have been deleted.");
      refreshData();
    }
  };

  const handleLoadCloudRecord = async (id) => {
    setIsLoading(true);
    const session = await loadFromDB(id);
    setIsLoading(false);
    if (session) {
       // Adapt DB structure to frontend session structure
       setCurrentSession({
         id: session._id,
         fileName: session.title,
         uploadDate: session.timestamp,
         parsedData: session.parsedData,
         analytics: session.analytics,
         isRemote: true
       });
    }
  };

  const handleDeleteSession = async (id, isRemote = false) => {
    if (confirm("Are you sure you want to delete this session?")) {
       if (isRemote) {
         await deleteFromDB(id);
       } else {
         deleteSession(id);
       }
       refreshData();
       if (currentSession && (currentSession.id === id || currentSession._id === id)) {
         setCurrentSession(null);
       }
    }
  };

  const handleBackToHome = () => {
    setCurrentSession(null);
    setRecentSessions(getSessionsList());
  };

  // If viewing a session, show dashboard
  if (currentSession) {
    return <DashboardLayout 
             session={currentSession} 
             onBack={handleBackToHome} 
             onSessionDelete={handleDeleteSession} 
           />;
  }

  // Otherwise show Upload & History Screen
  return (
    <div className="flex" style={{ minHeight: '100vh' }}>
      
      {/* Sidebar for History */}
      <div className="glass" style={{ width: '350px', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Database size={20} className="text-accent" />
          <h2 style={{ fontSize: '1.125rem' }}>Cloud Database</h2>
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Cloud Records Section */}
          <section>
            <div className="flex items-center gap-2" style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>
              <Cloud size={14} /> Persistent Storage
            </div>
            
            {cloudRecords.length === 0 ? (
               <div style={{ padding: '2rem 1rem', textAlign: 'center', background: 'rgba(0,0,0,0.02)', borderRadius: 'var(--radius)', border: '1px dashed var(--border)' }}>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>No cloud records yet.</p>
               </div>
            ) : (
              <div className="flex-col gap-2">
                {cloudRecords.map(sess => (
                  <div key={sess._id} className="card flex items-center justify-between" style={{ padding: '0.75rem', cursor: 'pointer', position: 'relative' }} onClick={() => handleLoadCloudRecord(sess._id)}>
                     <div style={{ overflow: 'hidden', flex: 1 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{sess.title}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{new Date(sess.timestamp).toLocaleDateString()}</p>
                     </div>
                     <button 
                        onClick={(e) => { e.stopPropagation(); handleDeleteSession(sess._id, true); }}
                        style={{ background: 'transparent', border: 'none', color: '#ef4444', opacity: 0.4, cursor: 'pointer', padding: '0.25rem' }}
                        onMouseEnter={(e) => e.target.style.opacity = 1}
                        onMouseLeave={(e) => e.target.style.opacity = 0.4}
                     >
                        <Trash2 size={14} />
                     </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Local Session Section */}
          <section>
            <div className="flex items-center gap-2" style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>
              <History size={14} /> Local cache
            </div>
            <div className="flex-col gap-2">
              {recentSessions.map(sess => (
                <div key={sess.id} className="card flex items-center justify-between" style={{ padding: '0.75rem', cursor: 'pointer', opacity: 0.8 }} onClick={() => handleLoadSession(sess.id)}>
                   <div style={{ overflow: 'hidden' }}>
                      <p style={{ fontWeight: 500, fontSize: '0.875rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{sess.fileName}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{new Date(sess.uploadDate).toLocaleDateString()}</p>
                   </div>
                   <ChevronRight size={14} className="text-text-secondary" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Main Upload Area */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
         {isLoading && (
           <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
              <div className="flex-col items-center gap-4">
                 <div style={{ width: '40px', height: '40px', border: '4px solid var(--accent-light)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                 <p style={{ fontWeight: 600, color: 'var(--accent)' }}>Fetching from Cloud...</p>
                 <style size={0}>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              </div>
           </div>
         )}
         <UploadScreen onUploadSuccess={handleUploadSuccess} />
      </div>

    </div>
  );
}

export default App;
