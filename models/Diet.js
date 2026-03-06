const mongoose = require('mongoose');

const dietSchema = new mongoose.Schema({
  title: String,
  goal: String,
  calories: Number,
  breakfast: String,
  lunch: String,
  dinner: String
});

module.exports = mongoose.model('Diet', dietSchema);
