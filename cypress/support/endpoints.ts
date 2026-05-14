export const Endpoints = {
  google: {
    auth: 'https://accounts.google.com/**',
    token: 'https://oauth2.googleapis.com/token',
    issuer: 'https://accounts.google.com',
  },
  youtube: {
    api: 'https://www.googleapis.com/youtube/**',
    scopes: 'https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/youtube',
  },
} as const;
