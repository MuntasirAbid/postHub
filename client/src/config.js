// In production the API serves the built client, so same-origin "/api" works.
// For local dev, client/.env.development points this at http://localhost:8800/api.
export const API_URL = process.env.REACT_APP_API_URL || "/api";
