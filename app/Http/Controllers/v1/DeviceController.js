'use strict'

const prisma = require('../../../Traits/PrismaClient');
const json   = require('../../../Traits/ApiResponser');

/*
|--------------------------------------------------------------------------
| Device Controller
|--------------------------------------------------------------------------
| Handles CRUD operations for devices and employee assignment.
| All operations are scoped to the authenticated admin (req.decoded.id).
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
    const devices = await prisma.device.findMany({
      where:   { adminId: req.decoded.id },
      orderBy: { createdAt: 'desc' },
    });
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
    const existing = await prisma.device.findUnique({ where: { serialNumber: req.body.serialNumber } });

    if (existing) {
      return json.errorResponse(res, 'Serial number already exists.', 409);
    }

    const device = await prisma.device.create({
      data: {
        adminId:      req.decoded.id,
        deviceName:   req.body.deviceName,
        serialNumber: req.body.serialNumber,
        warranty:     req.body.warranty || '',
        expiry:       req.body.expiry   || '',
        cost:         req.body.cost     || '',
        image:        req.body.image    || '',
      },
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
    const data = {};

    if (req.body.deviceName   !== undefined) data.deviceName   = req.body.deviceName;
    if (req.body.serialNumber !== undefined) data.serialNumber = req.body.serialNumber;
    if (req.body.warranty     !== undefined) data.warranty     = req.body.warranty;
    if (req.body.expiry       !== undefined) data.expiry       = req.body.expiry;
    if (req.body.cost         !== undefined) data.cost         = req.body.cost;
    if (req.body.image        !== undefined) data.image        = req.body.image;
    if (req.body.status       !== undefined) data.status       = req.body.status;

    const scoped = await prisma.device.findFirst({
      where: { id: Number(req.params.id), adminId: req.decoded.id },
    });

    if (!scoped) {
      return json.errorResponse(res, 'Device not found.', 404);
    }

    const device = await prisma.device.update({
      where: { id: Number(req.params.id) },
      data,
    });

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
    const device = await prisma.device.findFirst({
      where: { id: Number(req.params.id), adminId: req.decoded.id },
    });

    if (!device) {
      return json.errorResponse(res, 'Device not found.', 404);
    }

    // Employee.deviceId FK has ON DELETE SET NULL — DB handles the cleanup automatically.
    await prisma.device.delete({ where: { id: Number(req.params.id) } });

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
    const adminId       = req.decoded.id;
    const deviceId      = Number(req.body.deviceId);
    const newEmployeeId = req.body.employeeId ? Number(req.body.employeeId) : null;

    // Find device scoped to this admin
    const device = await prisma.device.findFirst({
      where: { id: deviceId, adminId },
    });

    if (!device) {
      return json.errorResponse(res, 'Device not found.', 404);
    }

    // Validate new employee belongs to the same admin
    if (newEmployeeId) {
      const employee = await prisma.employee.findFirst({ where: { id: newEmployeeId, adminId } });
      if (!employee) {
        return json.errorResponse(res, 'Employee not found.', 404);
      }
    }

    // The FK lives on Employee.deviceId — find whoever currently holds this device and clear them
    const oldEmployee = await prisma.employee.findFirst({
      where: { deviceId, adminId },
    });

    if (oldEmployee && oldEmployee.id !== newEmployeeId) {
      await prisma.employee.update({
        where: { id: oldEmployee.id },
        data:  { deviceId: null },
      });
    }

    // Assign device to the new employee
    if (newEmployeeId) {
      await prisma.employee.update({
        where: { id: newEmployeeId },
        data:  { deviceId },
      });
    }

    json.successResponse(res, device);
  } catch (e) {
    next(e);
  }
};

module.exports = o;
