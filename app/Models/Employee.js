'use strict'

const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  adminId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:    { type: String, default: '', trim: true },
  deviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Device', default: null },
}, { timestamps: true });

mongoose.model('Employee', schema);
