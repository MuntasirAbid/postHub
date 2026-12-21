import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const poolOptions = { waitForConnections: true, connectionLimit: 10, enableKeepAlive: true };

const url = process.env.DATABASE_URL;
// Accepts false / False / 0 / off / no (with stray spaces or quotes).
const sslDisabled = ["false", "0", "off", "no"].includes(
  String(process.env.DB_SSL ?? "").replace(/["'\s]/g, "").toLowerCase()
);

// Build explicit options instead of passing the URL through, so nothing in the
// URL's query string can override the TLS choice.
const baseConfig = () => {
  if (url) {
    const u = new URL(url);
    return {
      host: u.hostname,
      port: u.port ? Number(u.port) : 3306,
      user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password),
      database: decodeURIComponent(u.pathname.replace(/^\//, "")),
    };
  }
  return {
    host: process.env.MYSQLHOST,
    port: process.env.MYSQLPORT,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    database: process.env.MYSQLDATABASE,
  };
};

const makePool = (useSsl) => {
  const cfg = baseConfig();
  console.log(
    `DB config: ${url ? "DATABASE_URL" : "MYSQL* vars"} host=${cfg.host} port=${cfg.port} ` +
      `database=${cfg.database} tls=${useSsl ? "on" : "off"}`
  );
  return mysql.createPool({
    ...cfg,
    ...poolOptions,
    ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
};

// TLS is attempted only with DATABASE_URL (Flux's proxy), unless DB_SSL is false.
let pool = makePool(Boolean(url) && !sslDisabled);
let triedFallback = false;

export const db = {
  query: (...args) => pool.query(...args),
  promise: () => pool.promise(),
};

// Call once at startup. If the server says it has no TLS support, reconnect without TLS.
export const verifyConnection = async () => {
  try {
    await pool.promise().query("SELECT 1");
  } catch (err) {
    if (err.code === "HANDSHAKE_NO_SSL_SUPPORT" && !triedFallback) {
      triedFallback = true;
      console.warn("Database does not support TLS; reconnecting without it.");
      pool.end(() => {});
      pool = makePool(false);
      await pool.promise().query("SELECT 1");
    } else {
      throw err;
    }
  }
};
