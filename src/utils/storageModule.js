/**
 * Handle data persistence using browser localStorage.
 */

const STORAGE_PREFIX = 'stats_analyzer_';

export const saveSession = (fileName, parsedData, analytics) => {
  try {
    const id = Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9);
    const sessionData = {
      id,
      fileName,
      uploadDate: new Date().toISOString(),
      parsedData,
      analytics
    };
    
    localStorage.setItem(`${STORAGE_PREFIX}${id}`, JSON.stringify(sessionData));
    return id;
  } catch (error) {
    console.error("Failed to save session to localStorage:", error);
    if (error.name === 'QuotaExceededError') {
      alert("Storage limit exceeded. Please delete some old sessions.");
    }
    return null;
  }
};

export const getSessionsList = () => {
  const sessions = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith(STORAGE_PREFIX)) {
      try {
        const item = JSON.parse(localStorage.getItem(key));
        sessions.push({
          id: item.id,
          fileName: item.fileName,
          uploadDate: item.uploadDate
        });
      } catch (e) {
         console.warn("Corrupted session data for key", key);
      }
    }
  }
  
  // Sort by newest first
  return sessions.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
};

export const loadSession = (id) => {
  try {
    const item = localStorage.getItem(`${STORAGE_PREFIX}${id}`);
    return item ? JSON.parse(item) : null;
  } catch (e) {
    console.error("Failed to load session", e);
    return null;
  }
};

export const deleteSession = (id) => {
  localStorage.removeItem(`${STORAGE_PREFIX}${id}`);
};
