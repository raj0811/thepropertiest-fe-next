// Base URL for API calls made from the browser. With NEXT_PUBLIC_BACKEND_URL set, requests go
// straight to the backend; without it they go through the /api rewrite in next.config.mjs.
// The backend must allow this site's origin in CORS, and be HTTPS if this site is.
export const API = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/+$/, "") || "/api";
