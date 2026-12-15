import axios, { AxiosError } from "axios";

export const http = axios.create({ baseURL: "/api", timeout: 15_000 });

export function errorMessage(error: unknown, fallback = "সংযোগে সমস্যা হচ্ছে। আবার চেষ্টা করুন।") {
  if (error instanceof AxiosError && typeof error.response?.data?.error === "string") return error.response.data.error;
  return fallback;
}

export const errorStatus = (error: unknown) => (error instanceof AxiosError ? error.response?.status : undefined);
