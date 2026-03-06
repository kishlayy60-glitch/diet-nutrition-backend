const authMiddleware = require('../middleware/authMiddleware');
const express = require('express');
const router = express.Router();
const Diet = require('../models/Diet');

// GET all diets
router.get('/', async (req, res) => {
  try {
    const diets = await Diet.find();
    res.json(diets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ADD diet
router.post('/add', async (req, res) => {
  try {
    const diet = new Diet(req.body);
    await diet.save();
    res.json({ message: 'Diet added' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE diet
router.put('/:id', async (req, res) => {
  try {
    const updatedDiet = await Diet.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedDiet);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE diet
router.delete('/:id', async (req, res) => {
  try {
    await Diet.findByIdAndDelete(req.params.id);
    res.json({ message: 'Diet deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
