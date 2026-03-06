const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

/* ===============================
   🌐 MIDDLEWARES
================================ */

// CORS (Angular + Postman safe)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

// Body parser
app.use(express.json());


/* ===============================
   🚏 ROUTES
================================ */

// 🔐 AUTH ROUTES
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// 🤖 AI DIET ROUTES
const aiDietRoutes = require('./routes/aiDietRoutes');
app.use('/api/ai-diet', aiDietRoutes);

// 📩 CONTACT ROUTES  ✅ (NEW ADD)
const contactRoutes = require('./routes/contactRoutes');
app.use('/api/contact', contactRoutes);


/* ===============================
   🧪 TEST ROUTE
================================ */
app.get('/', (req, res) => {
  res.send('✅ Diet Nutrition Backend Running 🚀');
});


/* ===============================
   ❌ GLOBAL ERROR HANDLER
================================ */
app.use((err, req, res, next) => {
  console.error('🔥 Server Error:', err);

  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: err.message
  });
});


/* ===============================
   🗄️ DATABASE + SERVER START
================================ */

const PORT = 5000;
const MONGO_URL = "mongodb+srv://testuser:test1234@cluster0.qulu4pt.mongodb.net/dietDB?retryWrites=true&w=majority";

mongoose
  .connect(MONGO_URL)
  .then(() => {
    console.log('✅ MongoDB Connected');

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Failed:', err.message);
  });