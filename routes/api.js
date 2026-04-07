'use strict'

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| Mounted at /api/v1
|
*/

const path   = require('path');
const express = require('express');
require('express-group-routes');

const multer = require('multer');

const authCtrl    = require('../app/Http/Controllers/v1/AuthController');
const userCtrl    = require('../app/Http/Controllers/v1/UserController');
const userReq     = require('../app/Http/Requests/UserValidator');
const deviceCtrl    = require('../app/Http/Controllers/v1/DeviceController');
const deviceReq     = require('../app/Http/Requests/DeviceValidator');
const employeeCtrl  = require('../app/Http/Controllers/v1/EmployeeController');
const employeeReq   = require('../app/Http/Requests/EmployeeValidator');
const uploadCtrl    = require('../app/Http/Controllers/v1/UploadController');

/*
|--------------------------------------------------------------------------
| Multer — Local Disk Storage
|--------------------------------------------------------------------------
| Files are saved to public/uploads/ with a timestamp-based filename.
|
*/

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../public/uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + ext);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    cb(null, allowed.test(path.extname(file.originalname).toLowerCase()));
  },
});

const app = express.Router();

app.group('/user', (Route) => {

  Route.post('/signup', userReq.signup, userReq.validate, userCtrl.signup);
  Route.post('/login',  userReq.signin, userReq.validate, userCtrl.login);

  Route.get('/',        authCtrl.authenticate, userCtrl.me);
  Route.get('/all',     authCtrl.authenticate, userCtrl.getAll);
  Route.put('/',        authCtrl.authenticate, userReq.edit, userReq.validate, userCtrl.edit);
  Route.delete('/:id',  authCtrl.authenticate, userCtrl.remove);

});

app.group('/device', (Route) => {

  Route.get('/',        authCtrl.authenticate, deviceCtrl.get);
  Route.post('/assign', authCtrl.authenticate, deviceReq.assign, deviceReq.validate, deviceCtrl.assign);
  Route.post('/',       authCtrl.authenticate, deviceReq.create, deviceReq.validate, deviceCtrl.create);
  Route.put('/:id',     authCtrl.authenticate, deviceReq.update, deviceReq.validate, deviceCtrl.update);
  Route.delete('/:id',  authCtrl.authenticate, deviceCtrl.delete);

});

app.group('/employee', (Route) => {

  Route.get('/',       authCtrl.authenticate, employeeCtrl.get);
  Route.post('/',      authCtrl.authenticate, employeeReq.create, employeeReq.validate, employeeCtrl.create);
  Route.put('/:id',    authCtrl.authenticate, employeeReq.update, employeeReq.validate, employeeCtrl.update);
  Route.delete('/:id', authCtrl.authenticate, employeeCtrl.delete);

});

/*
|--------------------------------------------------------------------------
| Upload
|--------------------------------------------------------------------------
*/

app.post('/upload', authCtrl.authenticate, upload.single('file'), uploadCtrl.localUpload);

module.exports = app;
