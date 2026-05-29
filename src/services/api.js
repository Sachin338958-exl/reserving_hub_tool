
// src/services/api.js

const DEFAULT_TIMEOUT_MS = 15000;
const pendingGetRequests = new Map();
const localJsonCache = new Map();
const pendingLocalJsonRequests = new Map();

const normalizeGetError = (error, url) => {
  if (error?.name === "AbortError") {
    console.error(`GET Request Timeout for ${url}`);
    return;
  }
  console.error("GET Request Error:", error);
};

/**
 * Standard GET request
 */
export const get = async (url, options = {}) => {
  const {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    dedupe = true,
    headers = {},
    signal,
  } = options;

  const requestKey = url;
  if (dedupe && pendingGetRequests.has(requestKey)) {
    return pendingGetRequests.get(requestKey);
  }

  const requestPromise = (async () => {
    const controller = signal ? null : new AbortController();
    const resolvedSignal = signal || controller?.signal;
    const timeoutId = controller
      ? setTimeout(() => controller.abort(), timeoutMs)
      : null;

    try {
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...headers,
        },
        signal: resolvedSignal,
      });

      if (!res.ok) {
        throw new Error(`HTTP Error! Status: ${res.status}`);
      }

      if (res.status === 204) {
        return {};
      }

      return await res.json();
    } catch (error) {
      normalizeGetError(error, url);
      return [];
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }
  })();

  if (dedupe) {
    pendingGetRequests.set(requestKey, requestPromise);
  }

  try {
    return await requestPromise;
  } finally {
    if (dedupe) {
      pendingGetRequests.delete(requestKey);
    }
  }
};

/**
 * Standard POST request
 */
export const post = async (url, data) => {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // "x-api-key": API_URLS.API_KEY || "",
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`HTTP Error! Status: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error("POST Request Error:", error);
    return [];
  }
};

/**
 * Standard PUT request
 */
export const put = async (url, data) => {
  try {
    const res = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        // "x-api-key": API_URLS.API_KEY || "",
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`HTTP Error! Status: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error("PUT Request Error:", error);
    return [];
  }
};

/**
 * Standard DELETE request
 */
export const del = async (url) => {
  try {
    const res = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        // "x-api-key": API_URLS.API_KEY || "",
      },
    });
    if (!res.ok) throw new Error(`HTTP Error! Status: ${res.status}`);
    return await res.json();
  } catch (error) {
    console.error("DELETE Request Error:", error);
    return [];
  }
};

/**
 * Fetch local JSON from public/assets/data
 */
export const fetchLocalJson = async (path) => {
  try {
    const res = await fetch(`${process.env.PUBLIC_URL}/assets/data/${path}`);
    if (!res.ok) throw new Error("Local JSON fetch failed");
    return await res.json();
  } catch (err) {
    console.error("fetchLocalJson Error:", err);
    return [];
  }
};

/**
 * Fetch local JSON from src/assets/data dynamically
 */
export const fetchLocalJsonDynamic = async (fileName) => {
  if (!fileName) {
    return [];
  }

  if (localJsonCache.has(fileName)) {
    return localJsonCache.get(fileName);
  }

  if (pendingLocalJsonRequests.has(fileName)) {
    return pendingLocalJsonRequests.get(fileName);
  }

  const requestPromise = (async () => {
  try {
    // Dynamic import
    "../assets/data/dataDignostic.json"
    const data = await import(`../assets/data/${fileName}`);
    const resolvedData = data.default || data; // Some bundlers put JSON under default
    localJsonCache.set(fileName, resolvedData);
    return resolvedData;
  } catch (err) {
    console.error("fetchLocalJsonDynamic Error:", err);
    return [];
  }
  })();

  pendingLocalJsonRequests.set(fileName, requestPromise);

  try {
    return await requestPromise;
  } finally {
    pendingLocalJsonRequests.delete(fileName);
  }
};