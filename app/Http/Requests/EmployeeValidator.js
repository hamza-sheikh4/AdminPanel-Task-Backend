'use strict'

const { check, validationResult } = require('express-validator');

/*
|--------------------------------------------------------------------------
| Employee Validator
|--------------------------------------------------------------------------
| Validation rule sets for creating and updating employees.
|
*/

const o = {};

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

o.create = [
  check('fullName')
    .trim()
    .not().isEmpty().withMessage('Full name is required.')
    .isLength({ max: 100 }).withMessage('Full name must not exceed 100 characters.'),

  check('email')
    .trim()
    .isEmail().withMessage('A valid email address is required.'),

  check('phone')
    .optional({ checkFalsy: true })
    .isLength({ max: 50 }).withMessage('Phone must not exceed 50 characters.'),
];

/*
|--------------------------------------------------------------------------
| Update
|--------------------------------------------------------------------------
*/

o.update = [
  check('fullName')
    .optional()
    .trim()
    .not().isEmpty().withMessage('Full name must not be empty.')
    .isLength({ max: 100 }).withMessage('Full name must not exceed 100 characters.'),

  check('email')
    .optional()
    .trim()
    .isEmail().withMessage('A valid email address is required.'),

  check('phone')
    .optional({ checkFalsy: true })
    .isLength({ max: 50 }).withMessage('Phone must not exceed 50 characters.'),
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
