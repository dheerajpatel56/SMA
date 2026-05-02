// Use relative path for production (since the server serves both API and Build)
const API_URL = window.location.origin.includes('localhost:5173') 
  ? 'http://localhost:5000/api' 
  : '/api';

export const saveToDB = async (title, parsedData, analytics) => {
  try {
    const response = await fetch(`${API_URL}/analyses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, parsedData, analytics })
    });
    return await response.json();
  } catch (error) {
    console.error("Failed to save to DB:", error);
    throw error;
  }
};

export const getDBAnalyses = async () => {
  try {
    const response = await fetch(`${API_URL}/analyses`);
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch from DB:", error);
    return [];
  }
};

export const loadFromDB = async (id) => {
  try {
    const response = await fetch(`${API_URL}/analyses/${id}`);
    return await response.json();
  } catch (error) {
    console.error("Failed to load from DB:", error);
    return null;
  }
};

export const deleteFromDB = async (id) => {
  try {
    await fetch(`${API_URL}/analyses/${id}`, { method: 'DELETE' });
  } catch (error) {
    console.error("Failed to delete from DB:", error);
  }
};
