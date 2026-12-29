// import {
//   getClientId,
//   initiateSpotifyLogin,
//   handleSpotifyCallback,
//   isAuthenticated,
//   fetchUserProfile,
//   fetchUserPlaylists,
//   logoutSpotify,
// } from '../services/spotify.js';

// export const initSpotifyWidget = async () => {
//   const root = document.getElementById('spotifyWidgetRoot');
//   if (!root) return;
//   const byId = id => root.querySelector('#' + id);
//   const pill = byId('spotifyPill');
//   const label = byId('spotifyPillLabel');
//   const drawer = byId('spotifyDrawer');
//   const close = byId('spotifyCloseBtn');
//   const disconnect = byId('spotifyLogoutBtn');
//   const prompt = byId('spotifyPrompt');
//   const connect = byId('connectSpotifyBtn');
//   const library = byId('spotifyLibrary');
//   const avatar = byId('spotifyUserAvatar');
//   const player = byId('spotifyPlayerIframe');
//   const list = byId('spotifyPlaylistsSection');
//   const status = byId('spotifyStatus');
//   const retry = byId('spotifyRetry');

//   function setOpen(open, restoreFocus = true) {
//     root.classList.toggle('is-open', open);
//     pill.setAttribute('aria-expanded', String(open));
//     if (open) {
//       drawer.inert = false;
//       drawer.setAttribute('aria-hidden', 'false');
//       close.focus({ preventScroll: true });
//       pill.inert = true;
//     } else {
//       pill.inert = false;
//       if (restoreFocus) pill.focus({ preventScroll: true });
//       drawer.inert = true;
//       drawer.setAttribute('aria-hidden', 'true');
//     }
//   }

//   pill.addEventListener('click', () => setOpen(true));
//   close.addEventListener('click', () => setOpen(false));
//   document.addEventListener('keydown', event => {
//     if (!drawer.inert && event.key === 'Escape') setOpen(false);
//   });
//   // This panel is non-modal. Leave focus on the destination of an outside click.
//   document.addEventListener('click', event => {
//     if (!drawer.inert && !root.contains(event.target)) setOpen(false, false);
//   });
//   document.addEventListener('focusin', event => {
//     if (!drawer.inert && !root.contains(event.target)) setOpen(false, false);
//   });

//   function selectPlaylist(playlist, button) {
//     if (button.getAttribute('aria-current') === 'true') return;
//     list.querySelector('[aria-current]')?.removeAttribute('aria-current');
//     button.setAttribute('aria-current', 'true');
//     player.src = 'https://open.spotify.com/embed/playlist/' + encodeURIComponent(playlist.id) + '?utm_source=generator&theme=0';
//     player.hidden = false;
//     label.textContent = playlist.name;
//     pill.setAttribute('aria-label', 'Open Spotify playlists, selected ' + playlist.name);
//   }

//   function playlistRow(playlist) {
//     const row = document.createElement('li');
//     const button = document.createElement('button');
//     button.type = 'button';
//     button.className = 'spotify-track';
//     button.setAttribute('aria-label', 'Load playlist ' + playlist.name);
//     const cover = document.createElement('span');
//     cover.className = 'spotify-track__cover';
//     if (playlist.images?.[0]?.url) {
//       const image = new Image();
//       image.alt = '';
//       image.loading = 'lazy';
//       image.onerror = () => image.remove();
//       image.src = playlist.images[0].url;
//       cover.append(image);
//     }

//     const meta = document.createElement('span');
//     const title = document.createElement('strong');
//     const detail = document.createElement('small');
//     const count = playlist.tracks?.total ?? playlist.items?.total;
//     title.textContent = playlist.name;
//     detail.textContent = Number.isInteger(count)
//       ? count + (count === 1 ? ' track' : ' tracks')
//       : playlist.owner?.display_name || 'Playlist';
//     meta.append(title, detail);
//     button.append(cover, meta);
//     button.addEventListener('click', () => selectPlaylist(playlist, button));
//     row.append(button);
//     return row;
//   }

//   let request = 0;
//   function showConnect(message = '') {
//     request++;
//     prompt.hidden = false;
//     library.hidden = disconnect.hidden = retry.hidden = player.hidden = true;
//     player.removeAttribute('src');
//     list.replaceChildren();
//     avatar.removeAttribute('src');
//     byId('spotifyUserName').textContent = '';
//     label.textContent = 'Spotify Playlists';
//     pill.setAttribute('aria-label', 'Open Spotify playlists');
//     status.textContent = message;
//   }

//   async function loadLibrary() {
//     const current = ++request;
//     prompt.hidden = retry.hidden = library.hidden = true;
//     disconnect.hidden = false;
//     status.textContent = 'Loading your playlists...';
//     try {
//       const profile = await fetchUserProfile();
//       if (current !== request) return;
//       if (!profile) throw new Error('Profile unavailable');
//       const playlists = await fetchUserPlaylists(30);
//       // Disconnecting while a request is in flight must leave the library cleared.
//       if (current !== request) return;
//       if (!playlists) throw new Error('Playlists unavailable');
//       const available = playlists.filter(item => item?.id);
//       byId('spotifyUserName').textContent = profile.display_name || 'Spotify user';
//       avatar.hidden = !profile.images?.[0]?.url;
//       avatar.onerror = () => { avatar.hidden = true; };
//       if (!avatar.hidden) avatar.src = profile.images[0].url;
//       library.hidden = false;
//       byId('spotifyCount').textContent = available.length;
//       list.replaceChildren(...available.map(playlistRow));
//       status.textContent = available.length ? '' : 'No playlists in this account yet.';
//       if (available.length) selectPlaylist(available[0], list.querySelector('button'));
//     } catch {
//       if (current !== request) return;
//       if (!isAuthenticated()) return showConnect('Your session expired. Please reconnect.');
//       status.textContent = 'Could not load your Spotify library.';
//       retry.hidden = false;
//     }
//   }

//   retry.addEventListener('click', loadLibrary);
//   disconnect.addEventListener('click', () => {
//     logoutSpotify();
//     showConnect();
//     connect.focus({ preventScroll: true });
//   });
//   connect.addEventListener('click', async () => {
//     try {
//       if (!getClientId()) {
//         status.textContent = 'Spotify sign-in is not configured for this site.';
//         return;
//       }
//       await initiateSpotifyLogin();
//     } catch {
//       status.textContent = 'Could not start Spotify sign-in. Please try again.';
//     }
//   });

//   try {
//     const callback = await handleSpotifyCallback();
//     if (callback.success || callback.error) setOpen(true);
//     if (isAuthenticated()) await loadLibrary();
//     else showConnect(callback.error ? 'Spotify sign-in did not finish. Please try again.' : '');
//   } catch {
//     showConnect('Spotify sign-in is unavailable in this browser.');
//   }
// };




import {
  getClientId,
  isSpotifyConfigured,
  initiateSpotifyLogin,
  handleSpotifyCallback,
  isAuthenticated,
  fetchUserProfile,
  fetchUserPlaylists,
  logoutSpotify,
} from "../services/spotify";

const SPOTIFY_EMBED_URL =
  "https://open.spotify.com/embed/playlist/";

export const initSpotifyWidget = () => {
  const root = document.getElementById("spotifyWidgetRoot");

  if (!root) return;

  const byId = (id) => root.querySelector(`#${id}`);

  const pill = byId("spotifyPill");
  const label = byId("spotifyPillLabel");
  const drawer = byId("spotifyDrawer");
  const close = byId("spotifyCloseBtn");
  const disconnect = byId("spotifyLogoutBtn");
  const prompt = byId("spotifyPrompt");
  const connect = byId("connectSpotifyBtn");
  const library = byId("spotifyLibrary");
  const avatar = byId("spotifyUserAvatar");
  const player = byId("spotifyPlayerIframe");
  const list = byId("spotifyPlaylistsSection");
  const status = byId("spotifyStatus");
  const retry = byId("spotifyRetry");

  const userName = byId("spotifyUserName");
  const count = byId("spotifyCount");

  const requiredElements = [
    pill,
    label,
    drawer,
    close,
    disconnect,
    prompt,
    connect,
    library,
    avatar,
    player,
    list,
    status,
    retry,
    userName,
    count,
  ];

  if (requiredElements.some((element) => !element)) {
    console.error("Spotify widget: Required elements are missing.");
    return;
  }

  let requestId = 0;
  let destroyed = false;
  let previousFocus = null;

  /**
   * Drawer Controls
   */

  const setOpen = (open, restoreFocus = true) => {
    if (destroyed) return;

    root.classList.toggle("is-open", open);

    pill.setAttribute("aria-expanded", String(open));

    if (open) {
      previousFocus = document.activeElement;

      drawer.inert = false;
      drawer.setAttribute("aria-hidden", "false");

      pill.inert = true;

      close.focus({ preventScroll: true });

    } else {
      pill.inert = false;

      drawer.inert = true;
      drawer.setAttribute("aria-hidden", "true");

      if (restoreFocus) {
        const target =
          previousFocus === pill ||
          previousFocus === close ||
          previousFocus === connect ||
          root.contains(previousFocus)
            ? pill
            : previousFocus;

        if (target?.isConnected) {
          target.focus({ preventScroll: true });
        }
      }

      previousFocus = null;
    }
  };

  const handlePillClick = () => setOpen(true);

  const handleCloseClick = () => setOpen(false);

  const handleKeydown = (event) => {
    if (
      !drawer.inert &&
      event.key === "Escape"
    ) {
      setOpen(false);
    }
  };

  // Non-modal drawer: do not steal focus after outside interaction.
  const handleOutsideClick = (event) => {
    if (
      !drawer.inert &&
      !root.contains(event.target)
    ) {
      setOpen(false, false);
    }
  };

  const handleOutsideFocus = (event) => {
    if (
      !drawer.inert &&
      !root.contains(event.target)
    ) {
      setOpen(false, false);
    }
  };

  pill.addEventListener("click", handlePillClick);
  close.addEventListener("click", handleCloseClick);

  document.addEventListener("keydown", handleKeydown);
  document.addEventListener("click", handleOutsideClick);
  document.addEventListener("focusin", handleOutsideFocus);

  /**
   * Reset Widget
   */

  const showConnect = (message = "") => {
    requestId++;

    prompt.hidden = false;
    library.hidden = true;
    disconnect.hidden = true;
    retry.hidden = true;
    player.hidden = true;

    player.removeAttribute("src");

    list.replaceChildren();

    avatar.removeAttribute("src");
    avatar.hidden = true;

    userName.textContent = "";
    count.textContent = "";

    label.textContent = "Spotify Playlists";

    pill.setAttribute(
      "aria-label",
      "Open Spotify playlists"
    );

    status.textContent = message;
  };

  /**
   * Playlist Selection
   */

  const selectPlaylist = (playlist, button) => {
    if (!playlist?.id || !button) return;

    if (button.getAttribute("aria-current") === "true") {
      return;
    }

    list.querySelector('[aria-current="true"]')
      ?.removeAttribute("aria-current");

    button.setAttribute("aria-current", "true");

    const embedUrl =
      SPOTIFY_EMBED_URL +
      encodeURIComponent(playlist.id) +
      "?utm_source=generator&theme=0";

    player.src = embedUrl;
    player.hidden = false;

    label.textContent = playlist.name;

    pill.setAttribute(
      "aria-label",
      `Open Spotify playlists, selected ${playlist.name}`
    );
  };

  /**
   * Playlist Rendering
   */

  const playlistRow = (playlist) => {
    const row = document.createElement("li");

    const button = document.createElement("button");

    button.type = "button";
    button.className = "spotify-track";

    button.setAttribute(
      "aria-label",
      `Load playlist ${playlist.name}`
    );

    const cover = document.createElement("span");

    cover.className = "spotify-track__cover";

    const imageUrl = playlist.images?.[0]?.url;

    if (imageUrl) {
      const image = new Image();

      image.alt = "";
      image.loading = "lazy";

      image.onerror = () => {
        image.remove();
      };

      image.src = imageUrl;

      cover.append(image);
    }

    const meta = document.createElement("span");

    const title = document.createElement("strong");
    const detail = document.createElement("small");

    const trackCount =
      playlist.tracks?.total ??
      playlist.items?.total;

    title.textContent = playlist.name || "Untitled playlist";

    detail.textContent = Number.isInteger(trackCount)
      ? `${trackCount} ${
          trackCount === 1 ? "track" : "tracks"
        }`
      : playlist.owner?.display_name || "Playlist";

    meta.append(title, detail);

    button.append(cover, meta);

    button.addEventListener("click", () => {
      selectPlaylist(playlist, button);
    });

    row.append(button);

    return row;
  };

  /**
   * Load Spotify Library
   */

  const loadLibrary = async () => {
    const currentRequest = ++requestId;

    prompt.hidden = true;
    retry.hidden = true;
    library.hidden = true;

    disconnect.hidden = false;

    status.textContent = "Loading your playlists...";

    try {
      const profile = await fetchUserProfile();

      if (
        destroyed ||
        currentRequest !== requestId
      ) {
        return;
      }

      if (!profile) {
        throw new Error("Spotify profile unavailable.");
      }

      const playlists = await fetchUserPlaylists(30);

      if (
        destroyed ||
        currentRequest !== requestId
      ) {
        return;
      }

      if (!Array.isArray(playlists)) {
        throw new Error("Spotify playlists unavailable.");
      }

      const available = playlists.filter(
        (playlist) => playlist?.id
      );

      userName.textContent =
        profile.display_name || "Spotify user";

      avatar.hidden = !profile.images?.[0]?.url;

      avatar.onerror = () => {
        avatar.hidden = true;
      };

      if (!avatar.hidden) {
        avatar.src = profile.images[0].url;
      } else {
        avatar.removeAttribute("src");
      }

      count.textContent = available.length;

      list.replaceChildren(
        ...available.map(playlistRow)
      );

      library.hidden = false;

      status.textContent = available.length
        ? ""
        : "No playlists in this account yet.";

      if (available.length) {
        const firstButton = list.querySelector("button");

        selectPlaylist(available[0], firstButton);
      } else {
        player.hidden = true;
        player.removeAttribute("src");
      }

    } catch (error) {
      if (
        destroyed ||
        currentRequest !== requestId
      ) {
        return;
      }

      if (!isAuthenticated()) {
        showConnect("Your session expired. Please reconnect.");
        return;
      }

      console.error("Spotify library error:", error);

      status.textContent =
        error.message || "Could not load your Spotify library.";

      retry.hidden = false;
    }
  };

  /**
   * Retry
   */

  const handleRetry = () => {
    loadLibrary();
  };

  retry.addEventListener("click", handleRetry);

  /**
   * Disconnect Spotify
   */

  const handleDisconnect = () => {
    logoutSpotify();

    showConnect();

    connect.focus({ preventScroll: true });
  };

  disconnect.addEventListener(
    "click",
    handleDisconnect
  );

  /**
   * Connect Spotify
   */

  const handleConnect = async () => {
    connect.disabled = true;

    try {
      if (!isSpotifyConfigured()) {
        throw new Error(
          "Spotify sign-in is not configured for this site."
        );
      }

      getClientId();

      status.textContent = "Connecting to Spotify...";

      await initiateSpotifyLogin();

    } catch (error) {
      console.error("Spotify login error:", error);

      status.textContent =
        error.message ||
        "Could not start Spotify sign-in. Please try again.";

      connect.disabled = false;
    }
  };

  connect.addEventListener("click", handleConnect);

  /**
   * Initialize Authentication
   */

  const initialize = async () => {
    try {
      const callback = await handleSpotifyCallback();

      if (destroyed) return;

      connect.disabled = false;

      if (callback.success || callback.error) {
        setOpen(true);
      }

      if (callback.success || isAuthenticated()) {
        await loadLibrary();
      } else {
        showConnect(
          callback.error
            ? "Spotify sign-in did not finish. Please try again."
            : ""
        );
      }

    } catch (error) {
      console.error(
        "Spotify initialization error:",
        error
      );

      showConnect(
        "Spotify is unavailable in this browser."
      );
    }
  };

  initialize();

  /**
   * Cleanup
   *
   * React calls this when the component unmounts.
   */

  return () => {
    destroyed = true;
    requestId++;

    pill.removeEventListener("click", handlePillClick);
    close.removeEventListener("click", handleCloseClick);

    document.removeEventListener("keydown", handleKeydown);
    document.removeEventListener("click", handleOutsideClick);
    document.removeEventListener("focusin", handleOutsideFocus);

    retry.removeEventListener("click", handleRetry);

    disconnect.removeEventListener(
      "click",
      handleDisconnect
    );

    connect.removeEventListener("click", handleConnect);

    // Restore the page to its original closed state.
    root.classList.remove("is-open");

    pill.inert = false;
    pill.setAttribute("aria-expanded", "false");

    drawer.inert = true;
    drawer.setAttribute("aria-hidden", "true");

    player.removeAttribute("src");
  };
};
