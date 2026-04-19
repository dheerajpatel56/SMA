require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const Analysis = require('./models/Analysis');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sma';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' })); // Higher limit for large student datasets

// Serve Static Files from Vite Build
app.use(express.static(path.join(__dirname, 'dist')));

// MongoDB Connection
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.get('/api/analyses', async (req, res) => {
  try {
    const list = await Analysis.find().sort({ timestamp: -1 }).select('title timestamp');
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/analyses/:id', async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id);
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' });
    res.json(analysis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/analyses', async (req, res) => {
  try {
    const { parsedData, analytics, title } = req.body;
    const newAnalysis = new Analysis({ parsedData, analytics, title });
    await newAnalysis.save();
    res.status(201).json(newAnalysis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/analyses/:id', async (req, res) => {
  try {
    await Analysis.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SPA Catch-all: Send all non-API requests to React's index.html
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
