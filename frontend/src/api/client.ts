import useUIStore from "../store/useUI";

const getBaseUrl = () => {
  if (typeof window !== "undefined") {
    // Check if we are on the Tailscale network
    if (window.location.hostname.includes('tail4b460b.ts.net')) {
        return "https://rpi.tail4b460b.ts.net:9443";
    }
    // Fallback for local development
    return `${window.location.protocol}//${window.location.hostname}:8000`;
  }
  return "http://localhost:8000";
};

export const BASE_URL = getBaseUrl();

export const apiFetch = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const msg = errorData.detail || "Something went wrong";
      
      useUIStore.getState().setError("API Error", msg);
      
      throw new Error(msg);
    }

    return response.json();
  } catch (err: any) {
    const errorMsg = err.message || "Could not connect to the server.";
    
    // Only set if not already set by the response.ok block
    if (!useUIStore.getState().error) {
        useUIStore.getState().setError("Network Error", errorMsg);
    }
    
    throw err;
  }
};
