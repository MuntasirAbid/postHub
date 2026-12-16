import dotenv from "dotenv";

dotenv.config();

// Production must provide JWT_SECRET (same value on every instance).
// Local development falls back to a fixed dev-only value.
if (!process.env.JWT_SECRET && process.env.NODE_ENV === "production") {
  throw new Error("JWT_SECRET environment variable is required in production");
}

export const JWT_SECRET = process.env.JWT_SECRET || "dev-only-secret";
