'use strict'

const mongoose = require('mongoose');
const Device = mongoose.model('Device');
const Employee = mongoose.model('Employee');

const json = require('../../../Traits/ApiResponser');

/*
|--------------------------------------------------------------------------
| Device Controller
|--------------------------------------------------------------------------
| Handles CRUD operations for devices and employee assignment.
| All operations are scoped to the authenticated admin (req.decoded._id).
|
*/

let o = {};

/*
|--------------------------------------------------------------------------
| Get
|--------------------------------------------------------------------------
*/

o.get = async (req, res, next) => {
  try {
    const devices = await Device.find({ adminId: req.decoded._id }).sort({ createdAt: -1 });
    json.successResponse(res, devices);
  } catch (e) {
    next(e);
  }
};

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

o.create = async (req, res, next) => {
  try {
    const existing = await Device.findOne({ serialNumber: req.body.serialNumber });

    if (existing) {
      return json.errorResponse(res, 'Serial number already exists.', 409);
    }

    const device = await Device.create({
      adminId: req.decoded._id,
      deviceName: req.body.deviceName,
      serialNumber: req.body.serialNumber,
      warranty: req.body.warranty || '',
      expiry: req.body.expiry || '',
      cost: req.body.cost || '',
      image: req.body.image || '',
    });

    json.successResponse(res, device, 201);
  } catch (e) {
    next(e);
  }
};

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

o.update = async (req, res, next) => {
  try {
    const fields = {};

    if (req.body.deviceName !== undefined) fields.deviceName = req.body.deviceName;
    if (req.body.serialNumber !== undefined) fields.serialNumber = req.body.serialNumber;
    if (req.body.warranty !== undefined) fields.warranty = req.body.warranty;
    if (req.body.expiry !== undefined) fields.expiry = req.body.expiry;
    if (req.body.cost !== undefined) fields.cost = req.body.cost;
    if (req.body.image !== undefined) fields.image = req.body.image;
    if (req.body.status !== undefined) fields.status = req.body.status;

    const device = await Device.findOneAndUpdate(
      { _id: req.params.id, adminId: req.decoded._id },
      { $set: fields },
      { new: true }
    );

    if (!device) {
      return json.errorResponse(res, 'Device not found.', 404);
    }

    json.successResponse(res, device);
  } catch (e) {
    next(e);
  }
};

/*
|--------------------------------------------------------------------------
| Delete
|--------------------------------------------------------------------------
*/

o.delete = async (req, res, next) => {
  try {
    const device = await Device.findOneAndDelete({ _id: req.params.id, adminId: req.decoded._id });

    if (!device) {
      return json.errorResponse(res, 'Device not found.', 404);
    }

    // Clear deviceId on the employee that was assigned this device
    if (device.employeeId) {
      await Employee.findByIdAndUpdate(device.employeeId, { $set: { deviceId: null } });
    }

    json.successResponse(res, { message: 'Device deleted successfully.' });
  } catch (e) {
    next(e);
  }
};

/*
|--------------------------------------------------------------------------
| Assign
|--------------------------------------------------------------------------
| Assigns or unassigns an employee to a device.
| Pass employeeId: null to unassign.
| Both device and employee must belong to the authenticated admin.
|
*/

o.assign = async (req, res, next) => {
  try {
    const adminId = req.decoded._id;
    const newEmployeeId = req.body.employeeId || null;

    // Find device scoped to this admin
    const existing = await Device.findOne({ _id: req.body.deviceId, adminId });

    if (!existing) {
      return json.errorResponse(res, 'Device not found.', 404);
    }

    // Validate new employee belongs to the same admin
    if (newEmployeeId) {
      const employee = await Employee.findOne({ _id: newEmployeeId, adminId });
      if (!employee) {
        return json.errorResponse(res, 'Employee not found.', 404);
      }
    }

    // If device was assigned to a different employee, clear that employee's deviceId
    if (existing.employeeId && String(existing.employeeId) !== String(newEmployeeId)) {
      await Employee.findByIdAndUpdate(existing.employeeId, { $set: { deviceId: null } });
    }

    // Update device with new employeeId
    const device = await Device.findByIdAndUpdate(
      req.body.deviceId,
      { $set: { employeeId: newEmployeeId } },
      { new: true }
    );

    // Update new employee with this deviceId (or clear old employee if unassigning)
    if (newEmployeeId) {
      await Employee.findByIdAndUpdate(newEmployeeId, { $set: { deviceId: device._id } });
    }

    json.successResponse(res, device);
  } catch (e) {
    next(e);
  }
};

module.exports = o;
