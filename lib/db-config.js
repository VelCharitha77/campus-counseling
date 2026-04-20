'use strict';

/** Default MySQL database name when `DB_NAME` is not set (neutral project id). */
const DEFAULT_DATABASE_NAME = 'campus_counseling';

function getDatabaseName() {
  return process.env.DB_NAME || DEFAULT_DATABASE_NAME;
}

/** Options for initial server connection before CREATE DATABASE (omit database field). */
function getMysqlBootstrapOptions() {
  return {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    port: Number(process.env.DB_PORT || 3306),
  };
}

function getMysqlPoolOptions(extra = {}) {
  return {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: getDatabaseName(),
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_POOL_LIMIT || 10),
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    ...extra,
  };
}

module.exports = {
  DEFAULT_DATABASE_NAME,
  getDatabaseName,
  getMysqlBootstrapOptions,
  getMysqlPoolOptions,
};
