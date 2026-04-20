/**
 * Minimal bootstrap script (legacy). Prefer `node lib/db.js` for full schema + seed data.
 */
const mysql = require('mysql2/promise');
const { getDatabaseName, getMysqlBootstrapOptions } = require('../lib/db-config');

async function initializeDatabase() {
  try {
    const connection = await mysql.createConnection(getMysqlBootstrapOptions());

    const dbName = getDatabaseName().replace(/`/g, '');
    await connection.execute(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.execute(`USE \`${dbName}\``);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS DEPARTMENT (
        department_id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL UNIQUE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS SPECIALIZATION (
        specialization_id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await connection.end();
    console.log('Minimal init finished. Run `node lib/db.js` for the complete schema.');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

initializeDatabase();
