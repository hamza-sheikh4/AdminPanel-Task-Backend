'use strict'

const prisma = require('../../../Traits/PrismaClient');

const jwt    = require('jsonwebtoken');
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
    id:    user.id,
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
    const existing = await prisma.user.findUnique({ where: { email: req.body.email } });

    if (existing) {
      return json.errorResponse(res, 'Email already in use.', 409);
    }

    const password = bcrypt.hashSync(req.body.password, 10);

    const user = await prisma.user.create({
      data: {
        fullName: req.body.fullName,
        email:    req.body.email,
        phone:    req.body.phone || '',
        password: password,
      },
    });

    const { password: _pw, ...data } = user;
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
    const user = await prisma.user.findUnique({ where: { email: req.body.email } });

    if (!user) {
      return json.errorResponse(res, 'Invalid email or password.', 401);
    }

    const valid = bcrypt.compareSync(req.body.password, user.password);

    if (!valid) {
      return json.errorResponse(res, 'Invalid email or password.', 401);
    }

    const { password: _pw, ...data } = user;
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
    const user = await prisma.user.findUnique({
      where: { id: req.decoded.id },
      select: {
        id: true, fullName: true, email: true,
        phone: true, image: true, role: true,
        createdAt: true, updatedAt: true,
      },
    });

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
    const data = {};

    if (req.body.fullName) data.fullName = req.body.fullName;
    if (req.body.phone)    data.phone    = req.body.phone;
    if (req.body.image)    data.image    = req.body.image;
    if (req.body.password) data.password = bcrypt.hashSync(req.body.password, 10);

    const user = await prisma.user.update({
      where: { id: req.decoded.id },
      data,
      select: {
        id: true, fullName: true, email: true,
        phone: true, image: true, role: true,
        createdAt: true, updatedAt: true,
      },
    });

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

    const where = {};
    if (role) where.role = role;
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email:    { contains: search, mode: 'insensitive' } },
      ];
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await prisma.user.count({ where });
    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit),
      select: {
        id: true, fullName: true, email: true,
        phone: true, image: true, role: true,
        createdAt: true, updatedAt: true,
      },
    });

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
    if (Number(req.params.id) === req.decoded.id) {
      return json.errorResponse(res, 'You cannot delete your own account.', 400);
    }

    const user = await prisma.user.delete({ where: { id: Number(req.params.id) } });

    if (!user) {
      return json.errorResponse(res, 'User not found.', 404);
    }

    json.successResponse(res, { message: 'User deleted successfully.' });

  } catch (err) {
    next(err);
  }
};

module.exports = o;
