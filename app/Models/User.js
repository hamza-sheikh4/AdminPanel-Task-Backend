'use strict'

const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  phone:    { type: String, default: '', trim: true },
  image:    { type: String, default: '' },
  role:     { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

mongoose.model('User', schema);
