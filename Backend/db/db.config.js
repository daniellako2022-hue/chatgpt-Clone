import mysql from "mysql2/promise";

const poolConfig = {
  host: process.env.MYSQL_HOST || "localhost",
  port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  connectionLimit: Number(process.env.MYSQL_CONN_LIMIT) || 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  idleTimeout: 60_000,
};

if (process.env.MYSQL_SSL === "true") {
  poolConfig.ssl = {
    rejectUnauthorized: true,
  };
}

const db = mysql.createPool(poolConfig);

export default db;
