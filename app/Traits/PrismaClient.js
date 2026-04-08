'use strict'

/*
|--------------------------------------------------------------------------
| Prisma Client
|--------------------------------------------------------------------------
| Singleton Prisma client instance shared across the application.
| Import this file wherever database access is needed.
|
*/

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

module.exports = prisma;
