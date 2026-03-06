const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email format"]
    },

    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true
    }

  },
  {
    timestamps: true   // ✅ Automatically adds createdAt & updatedAt
  }
);

module.exports = mongoose.model('Contact', contactSchema);