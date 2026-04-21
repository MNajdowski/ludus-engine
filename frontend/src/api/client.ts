const getBaseUrl = () => {
  if (typeof window !== "undefined") {
    // Dynamically point to the same host as the frontend, but port 8000
    return `${window.location.protocol}//${window.location.hostname}:8000`;
  }
  return "http://localhost:8000";
};

const BASE_URL = getBaseUrl();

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
      // Temporary alert for mobile debugging
      if (typeof window !== "undefined" && !response.ok) {
         console.error("API Error:", msg);
      }
      throw new Error(msg);
    }

    return response.json();
  } catch (err: any) {
    // If the network call itself fails (e.g. host unreachable)
    if (typeof window !== "undefined") {
      alert(`Network Error: ${err.message} \nTarget: ${BASE_URL}${endpoint}`);
    }
    throw err;
  }
};
