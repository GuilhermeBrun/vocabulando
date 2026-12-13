const allowedOrigins = new Set([
  'http://localhost:4200',
  'https://vocabulando.vercel.app',
]);

export function isAllowedOrigin(origin) {
  return (
    allowedOrigins.has(origin) ||
    /^https:\/\/vocabulando-[a-z0-9-]+\.vercel\.app$/i.test(origin)
  );
}

export const corsOptions = {
  origin(origin, callback) {
    if (!origin || isAllowedOrigin(origin)) {
      callback(null, true);
      return;
    }

    callback(null, false);
  },
};
