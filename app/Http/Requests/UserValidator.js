'use strict'

const { check, validationResult } = require('express-validator');

/*
|--------------------------------------------------------------------------
| User Validator
|--------------------------------------------------------------------------
| Validation rule sets for signup, login, and profile edit.
|
*/

const o = {};

o.signup = [
  check('fullName')
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters.'),
  check('email')
    .trim()
    .isEmail().withMessage('A valid email address is required.'),
  check('password')
    .isLength({ min: 8, max: 20 }).withMessage('Password must be between 8 and 20 characters.'),
];

o.signin = [
  check('email')
    .trim()
    .isEmail().withMessage('A valid email address is required.'),
  check('password')
    .isLength({ min: 8, max: 20 }).withMessage('Password must be between 8 and 20 characters.'),
];

o.edit = [
  check('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters.'),
  check('password')
    .optional()
    .isLength({ min: 8, max: 20 }).withMessage('Password must be between 8 and 20 characters.'),
  check('phone')
    .optional()
    .matches(/^(?:(?:\(?(?:00|\+)([1-4]\d\d|[1-9]\d?)\)?)?[\-\.\ \\\/]?)?((?:\(?\d{1,}\)?[\-\.\ \\\/]?){0,})(?:[\-\.\ \\\/]?(?:#|ext\.?|extension|x)[\-\.\ \\\/]?(\d+))?$/)
    .withMessage('Enter a valid phone number.'),
  check('image')
    .optional()
    .isString().withMessage('Image must be a string.'),
];

o.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Validation Error', errors: errors.array(), code: 400 });
  }
  next();
};

module.exports = o;
