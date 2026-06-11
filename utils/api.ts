import { useHomeStore } from "@/store/store";
import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";
import Cookies from "js-cookie";


const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:8080";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise: Promise<string> | null = null;

/**
 * Attach access token to every request
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken =
      Cookies.get("accessToken");

    if (accessToken) {
      config.headers.Authorization =
        `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Refresh access token
 */
async function refreshAccessToken(): Promise<string> {
  const refreshToken =
    Cookies.get("refreshToken");

  if (!refreshToken) {
    throw new Error(
      "Refresh token not found"
    );
  }

  const response = await axios.post(
    `${API_URL}/api/auth/refresh`,
    null,
    {
      headers: {
        "refreshToken":
          `Bearer ${refreshToken}`,
      },
    }
  );

  const newAccessToken =
    response.data?.accessToken;

  if (!newAccessToken) {
    throw new Error(
      "No access token returned"
    );
  }

  useHomeStore
  .getState()
  .setHomeData(response.data.email,10);

  Cookies.set(
    "accessToken",
    newAccessToken,
    {
      expires: 1, // 1 day
      secure:
        process.env.NODE_ENV ===
        "production",
      sameSite: "strict",
    }
  );
  return newAccessToken;
}

/**
 * Ensure only one refresh request runs
 */
async function getNewAccessToken() {
  if (!refreshPromise) {
    refreshPromise =
      refreshAccessToken()
        .finally(() => {
          refreshPromise = null;
        });
  }

  return refreshPromise;
}

/**
 * Logout user
 */
function logout() {
  Cookies.remove("accessToken");
  Cookies.remove("refreshToken");

  if (typeof window !== "undefined") {
    window.location.href =
      "/auth/signin";
  }
}

/**
 * Response interceptor
 */
api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest: any =
      error.config;

    const status =
      error.response?.status;

    const isAuthRequest =
      originalRequest?.url?.includes(
        "/auth/login"
      ) ||
      originalRequest?.url?.includes(
        "/auth/signup"
      ) ||
      originalRequest?.url?.includes(
        "/auth/otp"
      ) ||
      originalRequest?.url?.includes(
        "/auth/refresh"
      );

    if (
      status === 401 || status === 403 &&
      !originalRequest?._retry &&
      !isAuthRequest
    ) {
      originalRequest._retry = true;

      try {
        const newAccessToken =
          await getNewAccessToken();

        originalRequest.headers =
          originalRequest.headers ?? {};

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (refreshError) {

        logout();

        return Promise.reject(
          refreshError
        );
      }
    }

    return Promise.reject(error);
  }
);

export default api;