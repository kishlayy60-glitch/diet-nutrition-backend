const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const DietPlan = require('../models/DietPlan');

const JWT_SECRET = process.env.JWT_SECRET || 'dietplanner_secret_key';


// ================= AUTH =================
function authMiddleware(req, res, next) {

  const token = req.headers.authorization?.split(' ')[1];

  if (!token) return res.status(401).json({ message: "Login required" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}


// ================= SMART MEALS =================

const smartMeals = {

  low: {
    lowCal: {
      breakfast: ["Poha", "Upma", "Fruit Bowl"],
      lunch: ["Dal Rice", "Khichdi"],
      dinner: ["Veg Soup", "Curd Rice"]
    },
    midCal: {
      breakfast: ["Poha + Milk", "Upma + Banana"],
      lunch: ["Dal Rice + Salad", "Roti Sabzi"],
      dinner: ["Khichdi + Curd"]
    },
    highCal: {
      breakfast: ["Poha + Eggs", "Upma + Milk"],
      lunch: ["Dal Rice + Paneer", "Roti + Sabzi + Dal"],
      dinner: ["Curd Rice + Aloo Sabzi"]
    }
  },

  medium: {
    lowCal: {
      breakfast: ["Oats + Milk", "Fruit Smoothie"],
      lunch: ["Rajma Rice", "Dal + Salad"],
      dinner: ["Paneer Soup"]
    },
    midCal: {
      breakfast: ["Paneer Sandwich", "Oats + Banana"],
      lunch: ["Paneer Rice", "Dal + Roti"],
      dinner: ["Vegetable Pulao"]
    },
    highCal: {
      breakfast: ["Paneer Sandwich + Milk"],
      lunch: ["Rajma Rice + Paneer"],
      dinner: ["Paneer Curry + Roti"]
    }
  },

  high: {
    lowCal: {
      breakfast: ["Greek Yogurt", "Fruit Smoothie"],
      lunch: ["Grilled Chicken Salad"],
      dinner: ["Fish Soup"]
    },
    midCal: {
      breakfast: ["Egg Omelette", "Protein Smoothie"],
      lunch: ["Chicken Rice", "Paneer Bowl"],
      dinner: ["Fish Curry"]
    },
    highCal: {
      breakfast: ["Egg Omelette + Toast"],
      lunch: ["Chicken Rice + Paneer"],
      dinner: ["Grilled Chicken + Veg"]
    }
  }
};


// ================= HELPERS =================

const getRandom = arr => arr[Math.floor(Math.random() * arr.length)];

function calculateBMI(height, weight) {
  const h = height / 100;
  return (weight / (h * h)).toFixed(1);
}

function getBMIStatus(bmi) {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

// 🔥 IMPROVED CALORIE CALCULATION
function calculateCalories(height, weight, age, goal) {

  // Mifflin-St Jeor Formula (better than simple BMR)
  let bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;

  // Moderate activity factor
  let calories = bmr * 1.4;

  if (goal === 'cut') calories -= 400;
  if (goal === 'bulk') calories += 400;

  return Math.round(calories);
}

function calculatePortion(calories) {
  return {
    rice: Math.round(calories * 0.12) + " gm",
    roti: Math.max(2, Math.round(calories / 1000)),
    veggies: Math.round(calories * 0.18) + " gm",
    protein: Math.round(calories * 0.25) + " gm"
  };
}

function getBudgetCategory(budget) {
  if (budget <= 2000) return "low";
  if (budget <= 4000) return "medium";
  return "high";
}

function getCalorieLevel(calories) {
  if (calories < 1800) return "lowCal";
  if (calories < 2500) return "midCal";
  return "highCal";
}


// ================= GENERATE PLAN =================

router.post('/generate', (req, res) => {

  const { dietType, goal, height, weight, age, budget } = req.body;

  if (!height || !weight || !age || !budget) {
    return res.status(400).json({ message: "Body details missing" });
  }

  if (budget < 1000) {
    return res.status(400).json({ message: "Minimum budget ₹1000 required" });
  }

  const bmi = calculateBMI(height, weight);
  const bmiStatus = getBMIStatus(bmi);
  const calories = calculateCalories(height, weight, age, goal);

  const budgetType = getBudgetCategory(budget);
  const calorieLevel = getCalorieLevel(calories);

  const planData = smartMeals[budgetType][calorieLevel];
  const portions = calculatePortion(calories);

  const dailyBudget = Math.round(budget / 30);
  const costPerMeal = Math.round(dailyBudget / 3);
  const weeklyExpense = dailyBudget * 7;

  const weeklyPlan = [
    "Monday","Tuesday","Wednesday",
    "Thursday","Friday","Saturday","Sunday"
  ].map(day => ({

    day,

    breakfast: getRandom(planData.breakfast),
    lunch: getRandom(planData.lunch),
    dinner: getRandom(planData.dinner),

    portions,

    mealCost: {
      breakfast: costPerMeal,
      lunch: costPerMeal,
      dinner: costPerMeal
    },

    dailyBudget
  }));

  const groceryList = [
    ...new Set(
      weeklyPlan.flatMap(d => [
        d.breakfast,
        d.lunch,
        d.dinner
      ])
    )
  ];

  const cheapestCombo = {
    breakfast: weeklyPlan[0].breakfast,
    lunch: weeklyPlan[0].lunch,
    dinner: weeklyPlan[0].dinner,
    totalCost: dailyBudget
  };

  res.json({
    plan: {
      dietType,
      goal,
      bmi,
      bmiStatus,
      calories,
      monthlyBudget: budget,
      dailyBudget,
      costPerMeal,
      weeklyExpense,
      cheapestCombo,
      weeklyPlan,
      groceryList
    }
  });

});


// ================= SAVE / GET / DELETE SAME AS BEFORE =================

router.post('/save', authMiddleware, async (req, res) => {

  try {

    const plan = req.body;

    const newPlan = new DietPlan({
      userId: req.userId,
      dietType: plan.dietType,
      calories: plan.calories,
      goal: plan.goal,
      monthlyBudget: plan.monthlyBudget,
      dailyBudget: plan.dailyBudget,
      costPerMeal: plan.costPerMeal,
      weeklyExpense: plan.weeklyExpense,
      cheapestCombo: plan.cheapestCombo,
      weeklyPlan: plan.weeklyPlan,
      groceryList: plan.groceryList
    });

    await newPlan.save();

    res.json({
      message: "Plan Saved Successfully",
      savedPlan: newPlan
    });

  } catch (err) {
    console.log("Save Error:", err);
    res.status(500).json({ message: "Save Failed" });
  }

});

router.get('/all', authMiddleware, async (req, res) => {

  const plans = await DietPlan.find({
    userId: req.userId
  }).sort({ createdAt: -1 });

  res.json(plans);

});

router.delete('/:id', authMiddleware, async (req, res) => {

  await DietPlan.findOneAndDelete({
    _id: req.params.id,
    userId: req.userId
  });

  res.json({ message: "Deleted Successfully" });

});

module.exports = router;