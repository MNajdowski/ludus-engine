import { useState } from "react";
import { apiFetch, BASE_URL } from "../client";

export const usePost = <T, R = T>(baseUrl: string) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const post = async (data: T, urlOverride?: string): Promise<R | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFetch<R>(urlOverride || baseUrl, {
        method: "POST",
        body: JSON.stringify(data),
      });
      return result;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { post, loading, error };
};

export const useDelete = (baseUrl: string) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async (id: string, urlOverrideBase?: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const url = urlOverrideBase ? `${urlOverrideBase}/${id}` : `${baseUrl}/${id}`;
      await apiFetch(url, {
        method: "DELETE",
      });
      return true;
    } catch (err: any) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { remove, loading, error };
};

export const useUpload = (url: string) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const upload = async (file: File): Promise<{ url: string } | null> => {
        setLoading(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(`${BASE_URL}${url}`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Upload failed');
            }

            return await response.json();
        } catch (err: any) {
            setError(err.message);
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { upload, loading, error };
};

export const usePatch = <T, R = T>(url: string) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const patch = async (id: string, data: Partial<T>): Promise<R | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFetch<R>(`${url}/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      return result;
    } catch (err: any) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { patch, loading, error };
};
