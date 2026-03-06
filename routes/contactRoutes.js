const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');


/* ======================================
   📩 SAVE CONTACT MESSAGE
====================================== */
router.post('/', async (req, res) => {

  try {

    const { name, email, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Create new contact
    const newContact = new Contact({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim()
    });

    await newContact.save();

    res.status(201).json({
      success: true,
      message: 'Message saved successfully',
      data: newContact
    });

  } catch (err) {

    console.error('❌ Contact Save Error:', err);

    res.status(500).json({
      success: false,
      message: 'Server error while saving contact'
    });
  }
});


/* ======================================
   📋 GET ALL CONTACT MESSAGES (Admin)
====================================== */
router.get('/test-save', async (req, res) => {

  const newContact = new Contact({
    name: "Manual Test",
    email: "manual@test.com",
    message: "Testing direct save"
  });

  await newContact.save();

  res.json({ message: "Test data saved" });
});


module.exports = router;