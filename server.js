'use strict'

require('dotenv').config();

let config = {};
config.app = require('./config/app');

/*
 |--------------------------------------------------------------------------
 | Node_framwork - A Node Framework For Website & apis
 |--------------------------------------------------------------------------
 |
 | This file allows us to Starts server & gave functionality from the
 | built-in Node web server.
 |
 */

let express  = require('express');
let autoload = require('./bootstrap/autoload');
let prisma   = require('./app/Traits/PrismaClient');

let app = express();
app.use('/', autoload);

let http = require('http').Server(app);
global.io = require('socket.io')(http, { path: '/socket.io', });
require('./routes/socket');

/*
 |--------------------------------------------------------------------------
 | Start Server
 |--------------------------------------------------------------------------
 */

http.listen(config.app.port, () => {
  console.log('Server Running on port ' + config.app.port);
});

http.on('error', onError);
http.on('listening', onListening);

/*
 |--------------------------------------------------------------------------
 | Graceful Shutdown
 |--------------------------------------------------------------------------
 */

process.on('SIGINT',  () => prisma.$disconnect().then(() => process.exit(0)));
process.on('SIGTERM', () => prisma.$disconnect().then(() => process.exit(0)));


/**
* Event listener for HTTP server "error" event.
*/

function onError(error) {
  if (error.syscall !== 'listen') {
    throw error;
  }

  let bind = typeof config.app.port === 'string'
    ? 'Pipe ' + config.app.port
    : 'Port ' + config.app.port;

  switch (error.code) {
    case 'EACCES':
      console.error(bind + ' requires elevated privileges');
      process.exit(1);
    case 'EADDRINUSE':
      console.error(bind + ' is already in use');
      process.exit(1);
    default:
      throw error;
  }
}

/**
* Event listener for HTTP server "listening" event.
*/

function onListening() {
  let addr = http.address();
  let bind = typeof addr === 'string'
    ? 'pipe ' + addr
    : 'port ' + addr.port;
  console.log('Listening on ' + bind);
}