const localOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
];

export const isAllowedOrigin = (origin) =>
  !origin || [...localOrigins, process.env.CLIENT_URL].includes(origin);
