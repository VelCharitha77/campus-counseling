'use strict';

const mysql = require('mysql2/promise');
const { getMysqlPoolOptions } = require('./db-config');

/** Shared connection pool for API routes and database helpers. */
const pool = mysql.createPool(getMysqlPoolOptions());

module.exports = pool;
