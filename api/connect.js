import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const pool = { waitForConnections: true, connectionLimit: 10, enableKeepAlive: true };

// Flux (and many hosts) provide a single DATABASE_URL, e.g. mysql://user:pass@host:3307/db.
// Its port is a TLS proxy, so TLS is on by default; set DB_SSL=false to turn it off.
const config = process.env.DATABASE_URL
  ? {
      uri: process.env.DATABASE_URL,
      ...(process.env.DB_SSL === "false" ? {} : { ssl: { rejectUnauthorized: false } }),
      ...pool,
    }
  : {
      host: process.env.MYSQLHOST,
      port: process.env.MYSQLPORT,
      user: process.env.MYSQLUSER,
      password: process.env.MYSQLPASSWORD,
      database: process.env.MYSQLDATABASE,
      ...pool,
    };

export const db = mysql.createPool(config);
