import axios from "axios";

const apiBaseUrl =
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_API_URL ??
      "https://nextjs-sns-app-api-wnvl.onrender.com/api"
    : process.env.NEXT_PUBLIC_API_FOR_LOCAL ?? "http://localhost:3001/api";

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

export default apiClient;
