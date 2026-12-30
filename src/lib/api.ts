import { getFirebaseIdToken } from "./firebase";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://pixelmart-server-pearl.vercel.app"
    : "http://localhost:5000")
).replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status: number, code = "API_ERROR", details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  auth?: boolean;
  body?: unknown;
  isFormData?: boolean;
  bearerToken?: string;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  const { auth = false, body, isFormData = false, bearerToken, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (!isFormData && body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (bearerToken) {
    headers.set("Authorization", `Bearer ${bearerToken}`);
  } else if (auth && typeof window !== "undefined") {
    const token = await getFirebaseIdToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      payload?.message || `Request failed (${res.status})`,
      res.status,
      payload?.code || "REQUEST_FAILED",
      payload?.details
    );
  }
  return payload as ApiResponse<T>;
}

export async function downloadProtectedFile(productId: string, fallbackName = "pixelmart-asset") {
  const headers = new Headers();
  const token = await getFirebaseIdToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE_URL}/api/products/${encodeURIComponent(productId)}/download`, {
    method: "GET",
    headers,
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => null);
    throw new ApiError(errPayload?.message || "Download failed.", res.status, errPayload?.code);
  }

  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^\";]+)/i);
  const fileName = match ? decodeURIComponent(match[1].replace(/"/g, "")) : fallbackName;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
