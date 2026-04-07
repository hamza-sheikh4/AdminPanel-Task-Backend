'use strict'

const { check, validationResult } = require('express-validator');

/*
|--------------------------------------------------------------------------
| Device Validator
|--------------------------------------------------------------------------
| Validation rule sets for creating, updating, and assigning devices.
|
*/

const o = {};

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

o.create = [
  check('deviceName')
    .trim()
    .not().isEmpty().withMessage('Device name is required.')
    .isLength({ max: 100 }).withMessage('Device name must not exceed 100 characters.'),

  check('serialNumber')
    .trim()
    .not().isEmpty().withMessage('Serial number is required.')
    .isLength({ max: 100 }).withMessage('Serial number must not exceed 100 characters.'),

  check('warranty')
    .optional({ checkFalsy: true })
    .isLength({ max: 100 }).withMessage('Warranty must not exceed 100 characters.'),

  check('expiry')
    .optional({ checkFalsy: true })
    .isLength({ max: 50 }).withMessage('Expiry must not exceed 50 characters.'),

  check('cost')
    .optional({ checkFalsy: true })
    .isLength({ max: 50 }).withMessage('Cost must not exceed 50 characters.'),

  check('image')
    .optional({ checkFalsy: true })
    .isString().withMessage('Image must be a string.'),
];

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

o.update = [
  check('deviceName')
    .optional()
    .trim()
    .not().isEmpty().withMessage('Device name must not be empty.')
    .isLength({ max: 100 }).withMessage('Device name must not exceed 100 characters.'),

  check('serialNumber')
    .optional()
    .trim()
    .not().isEmpty().withMessage('Serial number must not be empty.')
    .isLength({ max: 100 }).withMessage('Serial number must not exceed 100 characters.'),

  check('warranty')
    .optional({ checkFalsy: true })
    .isLength({ max: 100 }).withMessage('Warranty must not exceed 100 characters.'),

  check('expiry')
    .optional({ checkFalsy: true })
    .isLength({ max: 50 }).withMessage('Expiry must not exceed 50 characters.'),

  check('cost')
    .optional({ checkFalsy: true })
    .isLength({ max: 50 }).withMessage('Cost must not exceed 50 characters.'),

  check('image')
    .optional({ checkFalsy: true })
    .isString().withMessage('Image must be a string.'),

  check('status')
    .optional()
    .isIn(['active', 'inactive']).withMessage('Status must be active or inactive.'),
];

/*
|--------------------------------------------------------------------------
| Assign
|--------------------------------------------------------------------------
*/

o.assign = [
  check('deviceId')
    .not().isEmpty().withMessage('Device ID is required.')
    .isMongoId().withMessage('Device ID must be a valid ID.'),

  check('employeeId')
    .optional({ nullable: true })
    .custom((val) => {
      if (val !== null && val !== '' && !/^[a-f\d]{24}$/i.test(val)) {
        throw new Error('Employee ID must be a valid ID.');
      }
      return true;
    }),
];

/*
|--------------------------------------------------------------------------
| Validate
|--------------------------------------------------------------------------
| Shared middleware — reads the result of the above rule chains.
|
*/

o.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Validation Error', errors: errors.array(), code: 400 });
  }
  next();
};

module.exports = o;
