const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  equipmentId: { type: Number, required: true }, // APPLICATION REFERENCE TO MYSQL
  createdAt: { type: Date, default: Date.now },
  damageFlag: { type: Boolean, required: true, default: false },
  notes: { type: String, required: true },
  checklist: [
    {
      item: { type: String, required: true },
      passed: { type: Boolean, required: true }
    }
  ]
});

module.exports = mongoose.model('Report', reportSchema);