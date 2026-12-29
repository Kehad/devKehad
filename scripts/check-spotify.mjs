// Synthetic browser session. Never send test tokens or fetch real playlists.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  getRedirectUri, initiateSpotifyLogin, handleSpotifyCallback,
  fetchUserPlaylists, fetchUserProfile, getAccessToken, logoutSpotify, isAuthenticated,
} from "../src/components/2d/services/spotify.js";

const memory = new Map();
let next;
globalThis.sessionStorage = {
  getItem: key => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
  removeItem: key => memory.delete(key),
};
globalThis.document = { title: "Spotify test" };
globalThis.window = {
  history: { state: {}, replaceState: (_, __, path) => visit(new URL(path, window.location)) },
};
function visit(url) {
  window.location = new URL(url);
  window.location.assign = href => { next = new URL(href); };
}

process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID = "test-client";
process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI = "https://kehad.netlify.app/spotify/callback";
visit("https://kehad.netlify.app/");
assert.equal(getRedirectUri(), process.env.NEXT_PUBLIC_SPOTIFY_REDIRECT_URI);
visit("http://localhost:3000/");
await initiateSpotifyLogin();
assert.equal(next.hostname, "127.0.0.1");
visit(next);
const redirect = "http://127.0.0.1:3000/spotify/callback";
assert.equal(getRedirectUri(), redirect);
assert.equal((await handleSpotifyCallback()).noCode, true);

let calls = 0;
let refreshes = 0;
let mode = "normal";
globalThis.fetch = async (url, options) => {
  calls++;
  if (url === "https://accounts.spotify.com/api/token") {
    assert.equal(options.method, "POST");
    const body = options.body;
    assert.equal(body.get("client_id"), "test-client");
    assert.equal(body.has("client_secret"), false);
    if (body.get("grant_type") === "authorization_code") {
      assert.equal(body.get("code"), "test-code");
      assert.equal(body.get("redirect_uri"), redirect);
      const challenge = createHash("sha256").update(body.get("code_verifier")).digest("base64url");
      assert.equal(challenge, next.searchParams.get("code_challenge"));
      return Response.json({ access_token: "first", refresh_token: "renew", expires_in: 3600 });
    }
    assert.equal(body.get("refresh_token"), "renew");
    refreshes++;
    return Response.json({ access_token: "new" + refreshes, expires_in: 3600 });
  }
  if (url === "https://api.spotify.com/v1/me") return Response.json({ display_name: "Fixture" });
  assert.equal(url, "https://api.spotify.com/v1/me/playlists?limit=30&offset=0");
  const auth = options.headers.Authorization;
  if (auth === "Bearer first" || mode === "revoked") return new Response(null, { status: 401 });
  assert.equal(auth, "Bearer new" + refreshes);
  if (mode === "limited") return new Response(null, { status: 429 });
  return Response.json({ items: [{ id: "fixture", name: "Playlist" }] });
};

await initiateSpotifyLogin();
assert.equal(next.origin, "https://accounts.spotify.com");
assert.equal(next.searchParams.get("scope"), "playlist-read-private playlist-read-collaborative");
assert.equal(next.searchParams.get("redirect_uri"), redirect);
assert.equal(next.searchParams.get("code_challenge_method"), "S256");
visit(redirect + "?code=invalid&state=wrong");
assert.equal((await handleSpotifyCallback()).success, false);
assert.equal(calls, 0);

const callback = () => visit(redirect + "?code=test-code&state=" + next.searchParams.get("state"));
callback();
assert.equal((await handleSpotifyCallback()).success, true);
assert.equal(window.location.search, "");
assert.ok(isAuthenticated());
assert.equal((await fetchUserPlaylists(30))[0].name, "Playlist");
assert.equal(refreshes, 1);
assert.equal((await fetchUserProfile()).display_name, "Fixture");
sessionStorage.setItem("spotify_expires_at", "0");
assert.deepEqual(await Promise.all([getAccessToken(), getAccessToken()]), ["new2", "new2"]);
assert.equal(refreshes, 2);
mode = "limited";
await assert.rejects(fetchUserPlaylists(30), { status: 429 });
assert.ok(isAuthenticated());
mode = "revoked";
await assert.rejects(fetchUserPlaylists(30), { status: 401 });
assert.equal(isAuthenticated(), false);
await initiateSpotifyLogin();
callback();
assert.ok((await handleSpotifyCallback()).success);
logoutSpotify();
assert.equal(memory.size, 0);
console.log("Spotify PKCE, callbacks, playlist reads, refresh, rate limits and disconnect passed.");
