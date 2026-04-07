'use strict'

const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  adminId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  deviceName:   { type: String, required: true, trim: true },
  serialNumber: { type: String, required: true, unique: true, trim: true },
  warranty:     { type: String, default: '' },
  expiry:       { type: String, default: '' },
  cost:         { type: String, default: '' },
  image:        { type: String, default: '' },
  status:       { type: String, enum: ['active', 'inactive'], default: 'active' },
  employeeId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },
}, { timestamps: true });

mongoose.model('Device', schema);
