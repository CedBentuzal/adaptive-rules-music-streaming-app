// ----------------------------------------------------------------------
// Adaptive rule engine for the music streaming demo.
//
// Both rules react to IMPLICIT behavior only (skips, replays) - never to
// an explicit user action like clicking "favorite". The system infers
// preference; it does not put words in the user's mouth.
//
// Rule 1 - Skip-based genre deprioritization:
//   If a user skips 3+ songs from the same genre in a row
//   -> Then lower that genre's recommendation weight.
//
// Rule 2 - Replay-based reinforcement:
//   If a user replays/loops the same song 3+ times
//   -> Then boost that song's genre weight and surface similar tracks
//      under "Because you replayed this" (Favorites list is untouched).
// ----------------------------------------------------------------------

const SKIP_THRESHOLD = 3;
const REPLAY_THRESHOLD = 3;

const state = {
  skipCounts: {},      // genre -> consecutive skip count
  replayCounts: {},    // songId -> consecutive replay count
  genreWeights: {},    // genre -> recommendation weight (starts at 1.0)
  currentSong: null,
  becauseReplayed: null, // { song, similar: [...] } once Rule 2 has fired
  log: []
};

function init() {
  const genres = [...new Set(SONGS.map(s => s.genre))];
  genres.forEach(g => {
    state.genreWeights[g] = 1.0;
    state.skipCounts[g] = 0;
  });

  renderLibrary();
  renderNowPlaying();
  renderRecommended();
  renderGenreWeights();
  renderLog();

  document.getElementById("reset-btn").addEventListener("click", resetSimulation);
}

// ---------- Rule 1: skip-based deprioritization ----------
function skipSong(song) {
  const genre = song.genre;
  state.skipCounts[genre] += 1;

  addLog(`Skipped "${song.title}" (${genre}) - streak ${state.skipCounts[genre]}/${SKIP_THRESHOLD}`);

  if (state.skipCounts[genre] >= SKIP_THRESHOLD) {
    state.genreWeights[genre] = Math.max(0.1, state.genreWeights[genre] * 0.5);
    state.skipCounts[genre] = 0;
    addLog(`Rule 1 triggered: ${genre} skipped ${SKIP_THRESHOLD}x in a row -> weight lowered to ${state.genreWeights[genre].toFixed(2)}`, true);
  }

  renderRecommended();
  renderGenreWeights();
  renderLog();
}

// ---------- Rule 2: replay-based reinforcement ----------
function loopSong(song) {
  state.replayCounts[song.id] = (state.replayCounts[song.id] || 0) + 1;

  addLog(`Replayed "${song.title}" - count ${state.replayCounts[song.id]}/${REPLAY_THRESHOLD}`);

  if (state.replayCounts[song.id] >= REPLAY_THRESHOLD) {
    state.genreWeights[song.genre] = state.genreWeights[song.genre] * 1.5;
    state.replayCounts[song.id] = 0;

    const similar = SONGS.filter(s => s.genre === song.genre && s.id !== song.id).slice(0, 3);
    state.becauseReplayed = { song, similar };

    addLog(`Rule 2 triggered: "${song.title}" replayed ${REPLAY_THRESHOLD}x -> ${song.genre} weight boosted to ${state.genreWeights[song.genre].toFixed(2)}`, true);
  }

  renderRecommended();
  renderGenreWeights();
  renderLog();
}

function playSong(song) {
  state.currentSong = song;
  renderNowPlaying();
}

function resetSimulation() {
  const genres = [...new Set(SONGS.map(s => s.genre))];
  genres.forEach(g => {
    state.genreWeights[g] = 1.0;
    state.skipCounts[g] = 0;
  });
  state.replayCounts = {};
  state.currentSong = null;
  state.becauseReplayed = null;
  state.log = [];

  renderNowPlaying();
  renderRecommended();
  renderGenreWeights();
  renderLog();
}

// ---------- Rendering ----------
function renderLibrary() {
  const el = document.getElementById("library-list");
  el.innerHTML = SONGS.map(song => `
    <div class="song-card">
      <div class="song-info">
        <span class="song-title">${song.title}</span>
        <span class="song-artist">${song.artist}</span>
        <span class="genre-badge">${song.genre}</span>
      </div>
      <div class="song-actions">
        <button onclick="playSong(SONGS.find(s=>s.id===${song.id}))">Play</button>
        <button onclick="skipSong(SONGS.find(s=>s.id===${song.id}))">Skip</button>
        <button onclick="loopSong(SONGS.find(s=>s.id===${song.id}))">Loop</button>
      </div>
    </div>
  `).join("");
}

function renderNowPlaying() {
  const el = document.getElementById("now-playing");
  if (!state.currentSong) {
    el.innerHTML = `<p class="empty-state">Nothing playing. Press Play on a song.</p>`;
    return;
  }
  const song = state.currentSong;
  el.innerHTML = `
    <div class="now-playing-card">
      <span class="song-title">${song.title}</span>
      <span class="song-artist">${song.artist}</span>
      <span class="genre-badge">${song.genre}</span>
    </div>
  `;
}

function renderRecommended() {
  const el = document.getElementById("recommended-list");
  const sorted = [...SONGS].sort((a, b) => state.genreWeights[b.genre] - state.genreWeights[a.genre]);

  el.innerHTML = sorted.map(song => {
    const weight = state.genreWeights[song.genre];
    const faded = weight < 1 ? "faded" : "";
    return `
      <div class="rec-row ${faded}">
        <span class="song-title">${song.title}</span>
        <span class="genre-badge">${song.genre}</span>
        <span class="weight-tag">w=${weight.toFixed(2)}</span>
      </div>
    `;
  }).join("");

  const becauseEl = document.getElementById("because-replayed");
  if (!state.becauseReplayed) {
    becauseEl.innerHTML = "";
    return;
  }
  const { song, similar } = state.becauseReplayed;
  becauseEl.innerHTML = `
    <h3>Because you replayed "${song.title}"</h3>
    <div>${similar.map(s => `<div class="rec-row"><span class="song-title">${s.title}</span><span class="genre-badge">${s.genre}</span></div>`).join("") || "<p class='empty-state'>No other tracks in this genre yet.</p>"}</div>
  `;
}

function renderGenreWeights() {
  const el = document.getElementById("genre-weights");
  const genres = Object.keys(state.genreWeights);
  const maxWeight = Math.max(...Object.values(state.genreWeights), 1);

  el.innerHTML = genres.map(g => {
    const weight = state.genreWeights[g];
    const pct = Math.min(100, (weight / maxWeight) * 100);
    return `
      <div class="weight-row">
        <span class="weight-label">${g}</span>
        <div class="weight-bar-track"><div class="weight-bar-fill" style="width:${pct}%"></div></div>
        <span class="weight-value">${weight.toFixed(2)}</span>
      </div>
    `;
  }).join("");
}

function addLog(message, isRule = false) {
  state.log.unshift({ message, isRule, time: new Date().toLocaleTimeString() });
  if (state.log.length > 30) state.log.pop();
}

function renderLog() {
  const el = document.getElementById("log-list");
  if (state.log.length === 0) {
    el.innerHTML = `<li class="empty-state">No activity yet. Skip or loop a song to see the rules adapt.</li>`;
    return;
  }
  el.innerHTML = state.log.map(entry => `
    <li class="${entry.isRule ? "rule-fired" : ""}">
      <span class="log-time">${entry.time}</span> ${entry.message}
    </li>
  `).join("");
}

document.addEventListener("DOMContentLoaded", init);
