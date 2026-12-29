// // ==========================================================================
// // Spotify Web API & PKCE Authentication Service
// // Enables visitor OAuth 2.0 PKCE login, playlist retrieval, and playback
// // ==========================================================================

// // Default Client ID loaded securely from environment (.env)
// export const DEFAULT_CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID || '';
// console.log('Spotify Client ID:', DEFAULT_CLIENT_ID);

// // Storage identifier keys configured via environment (.env) with safe defaults
// const SPOTIFY_CLIENT_ID_STORAGE_KEY = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID_KEY 
// const SPOTIFY_CLIENT_SECRET = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_SECRET
// const SPOTIFY_ACCESS_TOKEN_KEY = process.env.NEXT_PUBLIC_SPOTIFY_ACCESS_TOKEN_KEY 
// const SPOTIFY_REFRESH_TOKEN_KEY = process.env.NEXT_PUBLIC_SPOTIFY_REFRESH_TOKEN_KEY 
// const SPOTIFY_EXPIRES_AT_KEY = process.env.NEXT_PUBLIC_SPOTIFY_EXPIRES_AT_KEY 
// const SPOTIFY_VERIFIER_KEY = process.env.NEXT_PUBLIC_SPOTIFY_VERIFIER_KEY

// export const getClientId = () => {
//   return localStorage.getItem(SPOTIFY_CLIENT_ID_STORAGE_KEY) || DEFAULT_CLIENT_ID;
// };

// export const setClientId = (id) => {
//   if (id && id.trim()) {
//     localStorage.setItem(SPOTIFY_CLIENT_ID_STORAGE_KEY, id.trim());
//   } else {
//     localStorage.removeItem(SPOTIFY_CLIENT_ID_STORAGE_KEY);
//   }
// };

// export const getRedirectUri = () => {
//   return window.location.origin + window.location.pathname;
// };

// // ==========================================================================
// // PKCE Cryptographic Helpers (Web Crypto API)
// // ==========================================================================

// const generateRandomString = (length = 64) => {
//   const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
//   const values = crypto.getRandomValues(new Uint8Array(length));
//   return values.reduce((acc, x) => acc + possible[x % possible.length], '');
// };

// const sha256 = async (plain) => {
//   const encoder = new TextEncoder();
//   const data = encoder.encode(plain);
//   return window.crypto.subtle.digest('SHA-256', data);
// };

// const base64UrlEncode = (input) => {
//   return btoa(String.fromCharCode(...new Uint8Array(input)))
//     .replace(/=/g, '')
//     .replace(/\+/g, '-')
//     .replace(/\//g, '_');
// };

// // ==========================================================================
// // OAuth 2.0 PKCE Flow
// // ==========================================================================

// export const initiateSpotifyLogin = async () => {
//   const clientId = getClientId();
//   const redirectUri = getRedirectUri();
//   const scope = [
//     'playlist-read-private',
//     'playlist-read-collaborative',
//     'user-read-private',
//     'user-read-email',
//   ].join(' ');

//   const verifier = generateRandomString(64);
//   const hashed = await sha256(verifier);
//   const challenge = base64UrlEncode(hashed);

//   localStorage.setItem(SPOTIFY_VERIFIER_KEY, verifier);

//   console.log('Initiating Spotify Login with PKCE', {
//     clientId,
//     redirectUri,
//     scope,
//     verifier,
//     challenge,
//   });

//   const params = new URLSearchParams({
//     client_id: clientId,
//     response_type: 'code',
//     redirect_uri: redirectUri,
//     code_challenge_method: 'S256',
//     code_challenge: challenge,
//     scope: scope,
//   });

//   window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`;
// };

// export const handleSpotifyCallback = async () => {
//   const urlParams = new URLSearchParams(window.location.search);
//   const code = urlParams.get('code');
//   const error = urlParams.get('error');

//   if (error) {
//     console.error('Spotify Auth Error:', error);
//     cleanUrl();
//     return { success: false, error };
//   }

//   if (!code) {
//     return { success: false, noCode: true };
//   }

//   const verifier = localStorage.getItem(SPOTIFY_VERIFIER_KEY);
//   if (!verifier) {
//     cleanUrl();
//     return { success: false, error: 'Missing code verifier' };
//   }

//   const clientId = getClientId();
//   const redirectUri = getRedirectUri();

//   try {
//     const response = await fetch('https://accounts.spotify.com/api/token', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/x-www-form-urlencoded',
//       },
//       body: new URLSearchParams({
//         client_id: clientId,
//         grant_type: 'authorization_code',
//         code: code,
//         redirect_uri: redirectUri,
//         code_verifier: verifier,
//       }),
//     });

//     const data = await response.json();

//     if (!response.ok || data.error) {
//       throw new Error(data.error_description || data.error || 'Failed to exchange token');
//     }

//     saveTokens(data);
//     localStorage.removeItem(SPOTIFY_VERIFIER_KEY);
//     cleanUrl();
//     return { success: true };
//   } catch (err) {
//     console.error('Token Exchange Failed:', err);
//     cleanUrl();
//     return { success: false, error: err.message };
//   }
// };

// const cleanUrl = () => {
//   const cleanUrl = window.location.origin + window.location.pathname;
//   window.history.replaceState({}, document.title, cleanUrl);
// };

// const saveTokens = (data) => {
//   if (data.access_token) {
//     localStorage.setItem(SPOTIFY_ACCESS_TOKEN_KEY, data.access_token);
//   }
//   if (data.refresh_token) {
//     localStorage.setItem(SPOTIFY_REFRESH_TOKEN_KEY, data.refresh_token);
//   }
//   if (data.expires_in) {
//     const expiresAt = Date.now() + data.expires_in * 1000;
//     localStorage.setItem(SPOTIFY_EXPIRES_AT_KEY, expiresAt.toString());
//   }
// };

// export const getAccessToken = async () => {
//   const token = localStorage.getItem(SPOTIFY_ACCESS_TOKEN_KEY);
//   const expiresAt = Number(localStorage.getItem(SPOTIFY_EXPIRES_AT_KEY) || 0);

//   if (!token) return null;

//   // Refresh if token expires in less than 60 seconds
//   if (Date.now() > expiresAt - 60000) {
//     return await refreshAccessToken();
//   }

//   return token;
// };

// export const refreshAccessToken = async () => {
//   const refreshToken = localStorage.getItem(SPOTIFY_REFRESH_TOKEN_KEY);
//   const clientId = getClientId();

//   if (!refreshToken) {
//     logoutSpotify();
//     return null;
//   }

//   try {
//     const response = await fetch('https://accounts.spotify.com/api/token', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/x-www-form-urlencoded',
//       },
//       body: new URLSearchParams({
//         client_id: clientId,
//         grant_type: 'refresh_token',
//         refresh_token: refreshToken,
//       }),
//     });

//     const data = await response.json();

//     if (!response.ok || data.error) {
//       logoutSpotify();
//       return null;
//     }

//     saveTokens(data);
//     return data.access_token;
//   } catch (err) {
//     console.error('Refresh Token Failed:', err);
//     logoutSpotify();
//     return null;
//   }
// };

// export const logoutSpotify = () => {
//   localStorage.removeItem(SPOTIFY_ACCESS_TOKEN_KEY);
//   localStorage.removeItem(SPOTIFY_REFRESH_TOKEN_KEY);
//   localStorage.removeItem(SPOTIFY_EXPIRES_AT_KEY);
//   localStorage.removeItem(SPOTIFY_VERIFIER_KEY);
// };

// export const isAuthenticated = () => {
//   return !!localStorage.getItem(SPOTIFY_ACCESS_TOKEN_KEY);
// };

// // ==========================================================================
// // Spotify API Endpoints
// // ==========================================================================

// export const fetchUserProfile = async () => {
//   const token = await getAccessToken();
//   if (!token) return null;

//   const res = await fetch('https://api.spotify.com/v1/me', {
//     headers: { Authorization: `Bearer ${token}` },
//   });

//   if (!res.ok) {
//     if (res.status === 401) logoutSpotify();
//     return null;
//   }

//   return res.json();
// };

// export const fetchUserPlaylists = async (limit = 20) => {
//   const token = await getAccessToken();
//   if (!token) return null;

//   const res = await fetch(`https://api.spotify.com/v1/me/playlists?limit=${limit}`, {
//     headers: { Authorization: `Bearer ${token}` },
//   });

//   if (!res.ok) {
//     if (res.status === 401) logoutSpotify();
//     return null;
//   }

//   const data = await res.json();
//   return data.items || [];
// };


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
  "user-read-private",
  "user-read-email",
];

const REFRESH_BUFFER = 60_000;

const isBrowser = () => typeof window !== "undefined";

let refreshPromise = null;

/**
 * Configuration
 */

export const getClientId = () => {
  const clientId = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;

  if (!clientId) {
    throw new Error("Spotify Client ID is missing.");
  }

  return clientId;
};

console.log(process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID)
console.log(process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI)

export const isSpotifyConfigured = () => {
  console.log(process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID);
  console.log(process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI);
  return Boolean(
    process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID &&
    process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI
  );
};
const isSpo = isSpotifyConfigured()
console.log(isSpo)

const getRedirectUri = () => {
  const redirectUri =
    process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI;

  if (!redirectUri) {
    throw new Error("Spotify Redirect URI is missing.");
  }

  return redirectUri;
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
  if (!code && !error) {
    return {
      success: false,
      noCode: true,
    };
  }

  const expectedState = storage.get(STORAGE.STATE);
  const verifier = storage.get(STORAGE.VERIFIER);

  try {
    if (error) {
      throw new Error(
        `Spotify authorization failed: ${error}`
      );
    }

    if (
      !expectedState ||
      !returnedState ||
      returnedState !== expectedState
    ) {
      throw new Error(
        "Invalid OAuth state. Please log in again."
      );
    }

    if (!verifier) {
      throw new Error(
        "Missing PKCE verifier. Please log in again."
      );
    }

    const response = await fetch(SPOTIFY_TOKEN_URL, {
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

    saveTokens(data);

    return {
      success: true,
    };

  } catch (error) {
    clearTokens();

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

  refreshPromise = (async () => {
    const refreshToken = storage.get(
      STORAGE.REFRESH_TOKEN
    );

    if (!refreshToken) {
      logoutSpotify();
      return null;
    }

    try {
      const response = await fetch(SPOTIFY_TOKEN_URL, {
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

      saveTokens(data);

      return data.access_token;

    } catch (error) {
      console.error(
        "Spotify refresh failed:",
        error.message
      );

      return null;

    } finally {
      refreshPromise = null;
    }
  })();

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
