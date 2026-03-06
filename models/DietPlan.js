const mongoose = require('mongoose');

const DietPlanSchema = new mongoose.Schema({

  // 🔐 LINK PLAN TO LOGGED-IN USER
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // 🥗 Diet Info
  dietType: {
    type: String,
    required: true,
    trim: true
  },

  calories: {
    type: Number,
    required: true,
    min: 500
  },

  goal: {
    type: String,
    enum: ['cut', 'maintain', 'bulk'],
    required: true
  },

  // 💰 BUDGET DATA
  monthlyBudget: {
    type: Number,
    required: true
  },

  dailyBudget: {
    type: Number,
    required: true
  },

  costPerMeal: {
    type: Number,
    required: true
  },

  weeklyExpense: {
    type: Number,
    required: true
  },

  // 💡 CHEAPEST COMBO
  cheapestCombo: {
    breakfast: String,
    lunch: String,
    dinner: String,
    totalCost: Number
  },

  // 📅 Weekly Plan
  weeklyPlan: [
    {
      day: { type: String, required: true },
      breakfast: { type: String, required: true },
      lunch: { type: String, required: true },
      dinner: { type: String, required: true },

      portions: {
        rice: String,
        roti: String,
        veggies: String,
        protein: String
      },

      // ✅ FIXED → must be Number
      dailyBudget: Number,

      // ✅ FIXED → store cost per meal for that day
      mealCost: {
        breakfast: Number,
        lunch: Number,
        dinner: Number
      }
    }
  ],

  // 🛒 Grocery List
  groceryList: {
    type: [String],
    default: []
  }

}, {
  timestamps: true
});

module.exports = mongoose.model('DietPlan', DietPlanSchema);