'use strict'

const mongoose = require('mongoose');
const Employee = mongoose.model('Employee');
const Device = mongoose.model('Device');

const json = require('../../../Traits/ApiResponser');

/*
|--------------------------------------------------------------------------
| Employee Controller
|--------------------------------------------------------------------------
| Handles CRUD operations for employees.
| All operations are scoped to the authenticated admin (req.decoded._id).
|
*/

let o = {};

/*
|--------------------------------------------------------------------------
| Get
|--------------------------------------------------------------------------
| GET /api/v1/employee
| Returns all employees for the authenticated admin.
|
*/

o.get = async (req, res, next) => {
  try {
    const employees = await Employee.find({ adminId: req.decoded._id }).sort({ createdAt: -1 });
    json.successResponse(res, employees);
  } catch (e) {
    next(e);
  }
};

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
| POST /api/v1/employee
| Creates a new employee under the authenticated admin. Email must be unique.
|
*/

o.create = async (req, res, next) => {
  try {
    const existing = await Employee.findOne({ email: req.body.email });

    if (existing) {
      return json.errorResponse(res, 'Email already in use.', 409);
    }

    const employee = await Employee.create({
      adminId: req.decoded._id,
      fullName: req.body.fullName,
      email: req.body.email,
      phone: req.body.phone || '',
    });

    json.successResponse(res, employee, 201);
  } catch (e) {
    next(e);
  }
};

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
| PUT /api/v1/employee/:id
| Updates an employee's fields. Scoped to the authenticated admin.
|
*/

o.update = async (req, res, next) => {
  try {
    const fields = {};

    if (req.body.fullName !== undefined) fields.fullName = req.body.fullName;
    if (req.body.phone !== undefined) fields.phone = req.body.phone;

    if (req.body.email !== undefined) {
      const conflict = await Employee.findOne({ email: req.body.email, _id: { $ne: req.params.id } });
      if (conflict) {
        return json.errorResponse(res, 'Email already in use.', 409);
      }
      fields.email = req.body.email;
    }

    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, adminId: req.decoded._id },
      { $set: fields },
      { new: true }
    );

    if (!employee) {
      return json.errorResponse(res, 'Employee not found.', 404);
    }

    json.successResponse(res, employee);
  } catch (e) {
    next(e);
  }
};

/*
|--------------------------------------------------------------------------
| Delete
|--------------------------------------------------------------------------
| DELETE /api/v1/employee/:id
| Deletes an employee scoped to the authenticated admin.
| Unassigns any device linked to them.
|
*/

o.delete = async (req, res, next) => {
  try {
    const employee = await Employee.findOneAndDelete({ _id: req.params.id, adminId: req.decoded._id });

    if (!employee) {
      return json.errorResponse(res, 'Employee not found.', 404);
    }

    // Unassign device if one was linked to this employee
    if (employee.deviceId) {
      await Device.findByIdAndUpdate(employee.deviceId, { $set: { employeeId: null } });
    }

    json.successResponse(res, { message: 'Employee deleted successfully.' });
  } catch (e) {
    next(e);
  }
};

module.exports = o;
