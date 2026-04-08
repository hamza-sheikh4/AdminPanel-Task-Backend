'use strict'

module.exports = {

    /*
    |--------------------------------------------------------------------------
    | Default Database Connection Name
    |--------------------------------------------------------------------------
    |
    | Here you may specify which of the database connections below you wish
    | to use as your default connection for all database work.
    |
    */

    'default': process.env.DB_CONNECTION || 'postgresql',

    /*
    |--------------------------------------------------------------------------
    | PostgreSQL Database
    |--------------------------------------------------------------------------
    |
    | Prisma reads DATABASE_URL directly from the environment.
    |
    */

    'postgresql': {
        'url': process.env.DATABASE_URL,
    }

}
