'use strict'

const mongoose = require('mongoose');
const User = mongoose.model('User');

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

let config = {};
config.app = require('../../../../config/app');
const { JWT_EXPIRES_IN } = require('../../../../config/constants');

const json = require('../../../Traits/ApiResponser');

/*
|--------------------------------------------------------------------------
| User Controller
|--------------------------------------------------------------------------
| Handles user signup, login, profile retrieval, profile editing,
| listing all users, and removing a user.
|
*/

const createToken = (user) => {
  return jwt.sign({
    _id:   user._id,
    email: user.email,
    role:  user.role,
  }, config.app.key, { expiresIn: JWT_EXPIRES_IN });
};

const o = {};

/*
|--------------------------------------------------------------------------
| Signup
|--------------------------------------------------------------------------
| POST /api/v1/user/signup
| Public. Creates a new user account and returns the user + token.
|
*/

o.signup = async (req, res, next) => {
  try {
    const existing = await User.findOne({ email: req.body.email });

    if (existing) {
      return json.errorResponse(res, 'Email already in use.', 409);
    }

    const password = bcrypt.hashSync(req.body.password, 10);

    let user = new User({
      fullName: req.body.fullName,
      email:    req.body.email,
      phone:    req.body.phone || '',
      password: password,
    });

    user = await user.save();

    const data = { ...user._doc };
    delete data.password;
    data.token = createToken(user);

    json.successResponse(res, data, 201);

  } catch (err) {
    next(err);
  }
};

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
| POST /api/v1/user/login
| Public. Validates credentials and returns the user + token.
|
*/

o.login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+password');

    if (!user) {
      return json.errorResponse(res, 'Invalid email or password.', 401);
    }

    const valid = bcrypt.compareSync(req.body.password, user.password);

    if (!valid) {
      return json.errorResponse(res, 'Invalid email or password.', 401);
    }

    const data = { ...user._doc };
    delete data.password;
    data.token = createToken(user);

    json.successResponse(res, data);

  } catch (err) {
    next(err);
  }
};

/*
|--------------------------------------------------------------------------
| Me
|--------------------------------------------------------------------------
| GET /api/v1/user
| Protected. Returns the currently authenticated user's profile.
|
*/

o.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.decoded._id);

    if (!user) {
      return json.errorResponse(res, 'User not found.', 404);
    }

    json.successResponse(res, user);

  } catch (err) {
    next(err);
  }
};

/*
|--------------------------------------------------------------------------
| Edit
|--------------------------------------------------------------------------
| PUT /api/v1/user
| Protected. Updates the authenticated user's profile fields.
|
*/

o.edit = async (req, res, next) => {
  try {
    const fields = {};

    if (req.body.fullName) fields.fullName = req.body.fullName;
    if (req.body.phone)    fields.phone    = req.body.phone;
    if (req.body.image)    fields.image    = req.body.image;
    if (req.body.password) fields.password = bcrypt.hashSync(req.body.password, 10);

    const user = await User.findByIdAndUpdate(
      req.decoded._id,
      { $set: fields },
      { new: true }
    );

    json.successResponse(res, user);

  } catch (err) {
    next(err);
  }
};

/*
|--------------------------------------------------------------------------
| Get All
|--------------------------------------------------------------------------
| GET /api/v1/user/all
| Protected. Returns a paginated list of users with optional search/role filter.
|
*/

o.getAll = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 50 } = req.query;

    const filter = {};
    if (role)   filter.role = role;
    if (search) filter.$or  = [
      { fullName: { $regex: search, $options: 'i' } },
      { email:    { $regex: search, $options: 'i' } },
    ];

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    json.successResponse(res, { users, total, page: Number(page) });

  } catch (err) {
    next(err);
  }
};

/*
|--------------------------------------------------------------------------
| Remove
|--------------------------------------------------------------------------
| DELETE /api/v1/user/:id
| Protected. Deletes a user by ID. Cannot delete your own account.
|
*/

o.remove = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.decoded._id)) {
      return json.errorResponse(res, 'You cannot delete your own account.', 400);
    }

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return json.errorResponse(res, 'User not found.', 404);
    }

    json.successResponse(res, { message: 'User deleted successfully.' });

  } catch (err) {
    next(err);
  }
};

module.exports = o;
