'use strict'

const prisma = require('../../../Traits/PrismaClient');
const json   = require('../../../Traits/ApiResponser');

/*
|--------------------------------------------------------------------------
| Employee Controller
|--------------------------------------------------------------------------
| Handles CRUD operations for employees.
| All operations are scoped to the authenticated admin (req.decoded.id).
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
    const employees = await prisma.employee.findMany({
      where:   { adminId: req.decoded.id },
      orderBy: { createdAt: 'desc' },
    });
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
    const existing = await prisma.employee.findUnique({ where: { email: req.body.email } });

    if (existing) {
      return json.errorResponse(res, 'Email already in use.', 409);
    }

    const employee = await prisma.employee.create({
      data: {
        adminId:  req.decoded.id,
        fullName: req.body.fullName,
        email:    req.body.email,
        phone:    req.body.phone || '',
      },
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
    const data = {};

    if (req.body.fullName !== undefined) data.fullName = req.body.fullName;
    if (req.body.phone    !== undefined) data.phone    = req.body.phone;

    if (req.body.email !== undefined) {
      const conflict = await prisma.employee.findFirst({
        where: { email: req.body.email, NOT: { id: Number(req.params.id) } },
      });
      if (conflict) {
        return json.errorResponse(res, 'Email already in use.', 409);
      }
      data.email = req.body.email;
    }

    const scoped = await prisma.employee.findFirst({
      where: { id: Number(req.params.id), adminId: req.decoded.id },
    });

    if (!scoped) {
      return json.errorResponse(res, 'Employee not found.', 404);
    }

    const employee = await prisma.employee.update({
      where: { id: Number(req.params.id) },
      data,
    });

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
    const employee = await prisma.employee.findFirst({
      where: { id: Number(req.params.id), adminId: req.decoded.id },
    });

    if (!employee) {
      return json.errorResponse(res, 'Employee not found.', 404);
    }

    // Employee.deviceId is the FK — deleting the employee row is sufficient;
    // Device has no reciprocal FK column to clear.
    await prisma.employee.delete({ where: { id: Number(req.params.id) } });

    json.successResponse(res, { message: 'Employee deleted successfully.' });
  } catch (e) {
    next(e);
  }
};

module.exports = o;
