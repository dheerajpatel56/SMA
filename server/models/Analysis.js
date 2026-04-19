const mongoose = require('mongoose');

const AnalysisSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    default: () => `Analysis ${new Date().toLocaleString()}`
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  parsedData: {
    type: Array,
    required: true
  },
  analytics: {
    type: Object,
    required: true
  }
});

module.exports = mongoose.model('Analysis', AnalysisSchema);
