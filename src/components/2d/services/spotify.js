/**
 * Spotify Web API Service
 * OAuth 2.0 Authorization Code with PKCE
 *
 * Browser-side implementation for Next.js.
 * No Client Secret required.
 */

const SPOTIFY_AUTH_URL = "https://accounts.spotify.com/authorize";
const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";
const SPOTIFY_API_URL = "https://api.spotify.com/v1";

const STORAGE = {
  ACCESS_TOKEN: "spotify_access_token",
  REFRESH_TOKEN: "spotify_refresh_token",
  EXPIRES_AT: "spotify_expires_at",
  VERIFIER: "spotify_code_verifier",
  STATE: "spotify_auth_state",
};

const SCOPES = [
  "playlist-read-private",
  "playlist-read-collaborative",
];

const REFRESH_BUFFER = 60_000;

const isBrowser = () => typeof window !== "undefined";

let refreshPromise = null;

/**
 * Configuration
 */

export const getClientId = () => {
  const clientId = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID?.trim();
  if (!clientId || clientId === "your_spotify_client_id_here") {
    throw new Error("Spotify sign-in is not configured for this site.");
  }
  return clientId;
};

export const getRedirectUri = () => {
  const { origin, hostname, protocol } = window.location;
  if (protocol !== "https:" && hostname !== "127.0.0.1" && hostname !== "[::1]") {
    throw new Error("Spotify needs HTTPS or a loopback IP address.");
  }
  // PKCE state and verifier are scoped to this tab and origin. Never send a
  // local or preview login back to the production site.
  const configured = process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI?.trim();
  const callback = new URL(configured || "/spotify/callback", origin);
  if (callback.origin !== origin) return origin + "/spotify/callback";
  if (!["/", "/spotify/callback"].includes(callback.pathname) || callback.hash || callback.search) {
    throw new Error("Spotify must return to /spotify/callback or the portfolio home page.");
  }
  return origin + callback.pathname;
};

/**
 * Session Storage
 */

const storage = {
  get(key) {
    if (!isBrowser()) return null;

    return sessionStorage.getItem(key);
  },

  set(key, value) {
    if (!isBrowser()) return;

    sessionStorage.setItem(key, value);
  },

  remove(key) {
    if (!isBrowser()) return;

    sessionStorage.removeItem(key);
  },
};

const clearTokens = () => {
  storage.remove(STORAGE.ACCESS_TOKEN);
  storage.remove(STORAGE.REFRESH_TOKEN);
  storage.remove(STORAGE.EXPIRES_AT);
};

const clearAuthData = () => {
  clearTokens();
  storage.remove(STORAGE.VERIFIER);
  storage.remove(STORAGE.STATE);
};

/**
 * PKCE Cryptographic Helpers
 */

const randomString = (length = 64) => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";

  const bytes = crypto.getRandomValues(
    new Uint8Array(length)
  );

  return Array.from(
    bytes,
    (byte) => chars[byte % chars.length]
  ).join("");
};

const sha256 = async (value) => {
  const data = new TextEncoder().encode(value);

  return crypto.subtle.digest("SHA-256", data);
};

const base64UrlEncode = (buffer) => {
  const bytes = new Uint8Array(buffer);

  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
};

/**
 * Authentication Status
 */

export const isAuthenticated = () => {
  return (
    isBrowser() &&
    Boolean(storage.get(STORAGE.ACCESS_TOKEN))
  );
};

/**
 * Initiate Spotify Login
 */

export const initiateSpotifyLogin = async () => {
  if (!isBrowser()) {
    throw new Error("Spotify login requires a browser.");
  }

  const clientId = getClientId();
  if (window.location.hostname === "localhost") {
    const local = new URL(window.location.href);
    local.hostname = "127.0.0.1";
    local.hash = "spotify";
    window.location.assign(local.href);
    return;
  }
  const redirectUri = getRedirectUri();

  const verifier = randomString(64);
  const state = randomString(32);

  const challenge = base64UrlEncode(
    await sha256(verifier)
  );

  storage.set(STORAGE.VERIFIER, verifier);
  storage.set(STORAGE.STATE, state);

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    code_challenge_method: "S256",
    code_challenge: challenge,
    scope: SCOPES.join(" "),
    state,
  });

  window.location.assign(
    `${SPOTIFY_AUTH_URL}?${params.toString()}`
  );
};

/**
 * URL Cleanup
 */

const cleanUrl = () => {
  if (!isBrowser()) return;

  window.history.replaceState(
    window.history.state,
    document.title,
    window.location.pathname + window.location.hash
  );
};

/**
 * Token Management
 */

const saveTokens = (data) => {
  if (!data?.access_token) {
    throw new Error("Spotify did not return an access token.");
  }

  storage.set(
    STORAGE.ACCESS_TOKEN,
    data.access_token
  );

  // Spotify may omit refresh_token during refresh.
  // Preserve the existing refresh token in that case.
  if (data.refresh_token) {
    storage.set(
      STORAGE.REFRESH_TOKEN,
      data.refresh_token
    );
  }

  if (data.expires_in) {
    storage.set(
      STORAGE.EXPIRES_AT,
      String(Date.now() + data.expires_in * 1000)
    );
  }
};

/**
 * Handle Spotify OAuth Callback
 */

export const handleSpotifyCallback = async () => {
  if (!isBrowser()) {
    return {
      success: false,
      error: "Browser required.",
    };
  }

  const params = new URLSearchParams(
    window.location.search
  );

  const code = params.get("code");
  const returnedState = params.get("state");
  const error = params.get("error");

  // Do not process unrelated page visits.
  if ((!code && !error) || (!returnedState && window.location.pathname !== "/spotify/callback")) {
    return {
      success: false,
      noCode: true,
    };
  }

  const expectedState = storage.get(STORAGE.STATE);
  const verifier = storage.get(STORAGE.VERIFIER);
  if (!expectedState || !returnedState || returnedState !== expectedState) {
    cleanUrl();
    return { success: false, error: "This sign-in expired. Reconnect from the same tab." };
  }

  try {
    if (error) {
      throw new Error(
        `Spotify authorization failed: ${error}`
      );
    }

    if (!verifier) {
      throw new Error(
        "Missing PKCE verifier. Please log in again."
      );
    }

    const response = await fetch(SPOTIFY_TOKEN_URL, {
      signal: AbortSignal.timeout(15000),
      method: "POST",

      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },

      body: new URLSearchParams({
        client_id: getClientId(),
        grant_type: "authorization_code",
        code,
        redirect_uri: getRedirectUri(),
        code_verifier: verifier,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error_description ||
        data.error ||
        "Unable to exchange Spotify authorization code."
      );
    }

    clearTokens();
    saveTokens(data);

    return {
      success: true,
    };

  } catch (error) {

    return {
      success: false,
      error: error.message,
    };

  } finally {
    storage.remove(STORAGE.VERIFIER);
    storage.remove(STORAGE.STATE);

    cleanUrl();
  }
};

/**
 * Logout
 */

export const logoutSpotify = () => {
  if (!isBrowser()) return;

  clearAuthData();
};

/**
 * Refresh Access Token
 */

export const refreshAccessToken = async () => {
  if (!isBrowser()) return null;

  // Avoid simultaneous refresh requests.
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = Promise.resolve().then(async () => {
    const refreshToken = storage.get(
      STORAGE.REFRESH_TOKEN
    );

    if (!refreshToken) {
      logoutSpotify();
      return null;
    }

    try {
      const response = await fetch(SPOTIFY_TOKEN_URL, {
        signal: AbortSignal.timeout(15000),
        method: "POST",

        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },

        body: new URLSearchParams({
          client_id: getClientId(),
          grant_type: "refresh_token",
          refresh_token: refreshToken,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (
          response.status === 400 ||
          response.status === 401
        ) {
          logoutSpotify();
        }

        throw new Error(
          data.error_description ||
          data.error ||
          "Spotify token refresh failed."
        );
      }

      if (storage.get(STORAGE.REFRESH_TOKEN) !== refreshToken) return null;
      saveTokens(data);
      return data.access_token;

    } catch (error) {
      if (!isAuthenticated()) return null;
      throw error;
    }
  }).finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};

/**
 * Get Valid Access Token
 */

export const getAccessToken = async () => {
  if (!isBrowser()) return null;

  const token = storage.get(STORAGE.ACCESS_TOKEN);

  if (!token) return null;

  const expiresAt = Number(
    storage.get(STORAGE.EXPIRES_AT) || 0
  );

  if (Date.now() >= expiresAt - REFRESH_BUFFER) {
    return refreshAccessToken();
  }

  return token;
};

/**
 * Spotify API Error
 */

export class SpotifyApiError extends Error {
  constructor(message, status, reason = null) {
    super(message);

    this.name = "SpotifyApiError";
    this.status = status;
    this.reason = reason;
  }
}

/**
 * Handle API Errors
 */

const handleApiError = async (response) => {
  let data = {};

  try {
    data = await response.json();
  } catch {
    // Response may not contain JSON.
  }

  const reason =
    data.error?.reason ||
    data.reason ||
    null;

  let message =
    data.error?.message ||
    data.message ||
    "Spotify API request failed.";

  if (response.status === 403) {
    message =
      "Access denied. Check your Spotify app access, " +
      "account eligibility and requested permissions.";
  }

  if (response.status === 429) {
    message =
      reason === "QUOTA_EXCEEDED"
        ? "Spotify API quota exceeded. Please try again later."
        : "Spotify rate limit reached. Please wait before trying again.";
  }

  if (response.status === 401) {
    message =
      "Spotify authorization expired. Please reconnect your account.";
  }

  throw new SpotifyApiError(
    message,
    response.status,
    reason
  );
};

/**
 * Generic Spotify API Request
 */

export const spotifyRequest = async (
  endpoint,
  options = {}
) => {
  let token = await getAccessToken();

  if (!token) {
    throw new Error(
      "Please connect your Spotify account."
    );
  }

  const makeRequest = (accessToken) => {
    return fetch(
      `${SPOTIFY_API_URL}${endpoint}`,
      {
        signal: AbortSignal.timeout(15000),
        ...options,

        headers: {
          ...options.headers,
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
  };

  let response = await makeRequest(token);

  // Retry only once after an unauthorized response.
  if (response.status === 401) {
    token = await refreshAccessToken();

    if (!token) {
      throw new SpotifyApiError(
        "Please reconnect your Spotify account.",
        401
      );
    }

    response = await makeRequest(token);
    if (response.status === 401 && storage.get(STORAGE.ACCESS_TOKEN) === token) logoutSpotify();
  }

  if (!response.ok) {
    await handleApiError(response);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
};

/**
 * Fetch Spotify User Profile
 */

export const fetchUserProfile = async () => {
  return spotifyRequest("/me");
};

/**
 * Fetch Spotify User Playlists
 */

export const fetchUserPlaylists = async (
  limit = 20,
  offset = 0
) => {
  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50 ||
    !Number.isInteger(offset) ||
    offset < 0
  ) {
    throw new Error(
      "Invalid playlist pagination parameters."
    );
  }

  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  const data = await spotifyRequest(
    `/me/playlists?${params.toString()}`
  );

  return data?.items || [];
};
