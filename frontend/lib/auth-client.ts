import { createAuthClient } from "better-auth/client";
import { twoFactorClient } from "better-auth/client/plugins";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5650";
// Strip /api so BA can add /api/auth via withPath (only adds if URL has no path)
const baseURL = API_URL.replace("/api", "");

export const authClient = createAuthClient({
  baseURL,
  plugins: [twoFactorClient()],
});
