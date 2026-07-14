const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5650/api";

export class ApiError extends Error {
  status: number;
  data: any;
  constructor(status: number, message: string, data?: any) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function fetchAPI(
  endpoint: string,
  options: RequestInit = {},
): Promise<any> {
  const method = options.method || "GET";
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(method !== "GET" ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    credentials: "include",
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      errorData.message || `Request failed with status ${response.status}`,
      errorData,
    );
  }

  return response.json();
}
