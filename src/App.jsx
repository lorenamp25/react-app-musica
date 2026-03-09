import React, { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const songsData = [
  {
    id: 1,
    title: "Night Drive",
    artist: "Velvet Lights",
    album: "After Midnight",
    mood: "Chill",
    duration: 214,
    playlist: "Chill Vibes",
    cover:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 2,
    title: "Focus Bloom",
    artist: "No Signal",
    album: "Deep Work",
    mood: "Focus",
    duration: 186,
    playlist: "Deep Focus",
    cover:
      "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 3,
    title: "Neon Pulse",
    artist: "Static Hearts",
    album: "Rush",
    mood: "Workout",
    duration: 201,
    playlist: "Gym Mode",
    cover:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 4,
    title: "Soft Letters",
    artist: "Mira Lane",
    album: "Moon Notes",
    mood: "Romantic",
    playlist: "Late Night",
    duration: 233,
    cover:
      "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 5,
    title: "Blue Window",
    artist: "North Avenue",
    album: "Stillness",
    mood: "Chill",
    playlist: "Chill Vibes",
    duration: 248,
    cover:
      "https://images.unsplash.com/photo-1496293455970-f8581aae0e3b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 6,
    title: "Code & Coffee",
    artist: "Loop Theory",
    album: "Productive Days",
    mood: "Focus",
    playlist: "Deep Focus",
    duration: 192,
    cover:
      "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 7,
    title: "Run Faster",
    artist: "Electro Fuel",
    album: "Motion",
    mood: "Workout",
    playlist: "Gym Mode",
    duration: 176,
    cover:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 8,
    title: "Golden Hour",
    artist: "Lina Vale",
    album: "Sunset Stories",
    mood: "Romantic",
    playlist: "Late Night",
    duration: 221,
    cover:
      "https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=1200&q=80",
  },
];

const moods = ["All", "Chill", "Focus", "Workout", "Romantic"];
const playlistNames = ["All", ...new Set(songsData.map((song) => song.playlist))];

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function App() {
  const [songs] = useState(songsData);
  const [search, setSearch] = useState("");
  const [activeMood, setActiveMood] = useState("All");
  const [activePlaylist, setActivePlaylist] = useState("All");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(36);
  const [volume, setVolume] = useState(72);
  const [theme, setTheme] = useState(() => localStorage.getItem("music-theme") || "dark");
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem("music-favorites");
    return saved ? JSON.parse(saved) : [1, 4];
  });
  const [queue, setQueue] = useState(() => songsData.map((song) => song.id));
  const [draggedSongId, setDraggedSongId] = useState(null);

  const intervalRef = useRef(null);
  const currentSong = songs[currentIndex];

  useEffect(() => {
    localStorage.setItem("music-favorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("music-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!isPlaying) {
      clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= currentSong.duration) {
          // eslint-disable-next-line react-hooks/immutability
          handleNext();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [isPlaying, currentSong]);

  const filteredSongs = useMemo(() => {
    return songs.filter((song) => {
      const matchSearch =
        song.title.toLowerCase().includes(search.toLowerCase()) ||
        song.artist.toLowerCase().includes(search.toLowerCase()) ||
        song.album.toLowerCase().includes(search.toLowerCase());

      const matchMood = activeMood === "All" || song.mood === activeMood;
      const matchPlaylist =
        activePlaylist === "All" || song.playlist === activePlaylist;

      return matchSearch && matchMood && matchPlaylist;
    });
  }, [songs, search, activeMood, activePlaylist]);

  const queueSongs = queue
    .map((id) => songs.find((song) => song.id === id))
    .filter(Boolean);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const playSong = (songId) => {
    const index = songs.findIndex((song) => song.id === songId);
    if (index !== -1) {
      setCurrentIndex(index);
      setProgress(0);
      setIsPlaying(true);
    }
  };

  const handleNext = () => {
    const currentQueueIndex = queue.indexOf(currentSong.id);
    const nextQueueIndex = (currentQueueIndex + 1) % queue.length;
    const nextSongId = queue[nextQueueIndex];
    const newIndex = songs.findIndex((song) => song.id === nextSongId);

    if (newIndex !== -1) {
      setCurrentIndex(newIndex);
      setProgress(0);
    }
  };

  const handlePrev = () => {
    const currentQueueIndex = queue.indexOf(currentSong.id);
    const prevQueueIndex = (currentQueueIndex - 1 + queue.length) % queue.length;
    const prevSongId = queue[prevQueueIndex];
    const newIndex = songs.findIndex((song) => song.id === prevSongId);

    if (newIndex !== -1) {
      setCurrentIndex(newIndex);
      setProgress(0);
    }
  };

  const handleSeek = (e) => {
    setProgress(Number(e.target.value));
  };

  const moveQueueItem = (fromId, toId) => {
    const updated = [...queue];
    const fromIndex = updated.indexOf(fromId);
    const toIndex = updated.indexOf(toId);

    if (fromIndex === -1 || toIndex === -1) return;

    const [movedItem] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, movedItem);

    setQueue(updated);
  };

  const bars = Array.from({ length: 18 }, (_, i) => i + 1);

  return (
    <div className={`music-app ${theme}`}>
      <div className="music-bg music-bg-1"></div>
      <div className="music-bg music-bg-2"></div>
      <div className="music-bg music-bg-3"></div>

      <header className="music-header">
        <div>
          <p className="music-label">PULSE PLAYER</p>
          <h1>Music that feels more like a real app</h1>
          <p className="music-subtitle">
            Spotify-inspired layout with playlists, queue sorting, favorites,
            visualizer, theme toggle and a stronger interface for portfolio.
          </p>
        </div>

        <div className="header-actions">
          <div className="header-stats">
            <div className="stat-card">
              <span>Tracks</span>
              <strong>{songs.length}</strong>
            </div>
            <div className="stat-card">
              <span>Favorites</span>
              <strong>{favorites.length}</strong>
            </div>
          </div>

          <button
            className="theme-toggle"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </header>

      <main className="music-layout">
        <aside className="sidebar">
          <div className="sidebar-card">
            <h3>Playlists</h3>
            <div className="playlist-list">
              {playlistNames.map((playlist) => (
                <button
                  key={playlist}
                  className={activePlaylist === playlist ? "playlist-chip active" : "playlist-chip"}
                  onClick={() => setActivePlaylist(playlist)}
                >
                  {playlist}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-card">
            <h3>Liked songs</h3>
            <div className="mini-liked-list">
              {songs
                .filter((song) => favorites.includes(song.id))
                .map((song) => (
                  <div key={song.id} className="mini-liked-item" onClick={() => playSong(song.id)}>
                    <img src={song.cover} alt={song.title} />
                    <div>
                      <strong>{song.title}</strong>
                      <span>{song.artist}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </aside>

        <section className="center-column">
          <div className="featured-player">
            <div className="cover-panel">
              <img
                src={currentSong.cover}
                alt={currentSong.title}
                className={isPlaying ? "rotating" : ""}
              />
            </div>

            <div className="player-info">
              <span className="song-mood">{currentSong.mood}</span>
              <h2>{currentSong.title}</h2>
              <p>
                {currentSong.artist} · {currentSong.album}
              </p>

              <div className="visualizer">
                {bars.map((bar) => (
                  <span
                    key={bar}
                    className={isPlaying ? "bar animated" : "bar"}
                    style={{ animationDelay: `${bar * 0.08}s` }}
                  ></span>
                ))}
              </div>

              <div className="progress-block">
                <div className="time-row">
                  <span>{formatTime(progress)}</span>
                  <span>{formatTime(currentSong.duration)}</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max={currentSong.duration}
                  value={progress}
                  onChange={handleSeek}
                  className="progress-range"
                />
              </div>

              <div className="controls">
                <button onClick={handlePrev}>⏮</button>
                <button className="play-btn" onClick={() => setIsPlaying(!isPlaying)}>
                  {isPlaying ? "⏸" : "▶"}
                </button>
                <button onClick={handleNext}>⏭</button>
              </div>

              <div className="volume-row">
                <span>🔊</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                />
                <span>{volume}%</span>
              </div>
            </div>
          </div>

          <div className="library-panel">
            <div className="library-top">
              <div className="search-box">
                <span>🔎</span>
                <input
                  type="text"
                  placeholder="Search by title, artist or album..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="mood-filters">
              {moods.map((mood) => (
                <button
                  key={mood}
                  className={activeMood === mood ? "mood-chip active" : "mood-chip"}
                  onClick={() => setActiveMood(mood)}
                >
                  {mood}
                </button>
              ))}
            </div>

            <div className="songs-list">
              {filteredSongs.map((song) => {
                const isCurrent = song.id === currentSong.id;
                const isFav = favorites.includes(song.id);

                return (
                  <article key={song.id} className={isCurrent ? "song-card active" : "song-card"}>
                    <div className="song-main" onClick={() => playSong(song.id)}>
                      <img src={song.cover} alt={song.title} />
                      <div className="song-text">
                        <h3>{song.title}</h3>
                        <p>{song.artist}</p>
                        <span>
                          {song.album} · {song.mood} · {song.playlist}
                        </span>
                      </div>
                    </div>

                    <div className="song-actions">
                      <span className="song-duration">{formatTime(song.duration)}</span>
                      <button
                        className={isFav ? "fav-btn active" : "fav-btn"}
                        onClick={() => toggleFavorite(song.id)}
                      >
                        ♥
                      </button>
                      <button className="mini-play" onClick={() => playSong(song.id)}>
                        ▶
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <aside className="right-column">
          <div className="queue-panel">
            <div className="panel-title-row">
              <h3>Queue</h3>
              <span>Drag to reorder</span>
            </div>

            <div className="queue-list">
              {queueSongs.map((song) => (
                <div
                  key={song.id}
                  className={song.id === currentSong.id ? "queue-item active" : "queue-item"}
                  draggable
                  onDragStart={() => setDraggedSongId(song.id)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedSongId !== null && draggedSongId !== song.id) {
                      moveQueueItem(draggedSongId, song.id);
                    }
                    setDraggedSongId(null);
                  }}
                  onClick={() => playSong(song.id)}
                >
                  <img src={song.cover} alt={song.title} />
                  <div>
                    <h4>{song.title}</h4>
                    <p>{song.artist}</p>
                  </div>
                  <span>{formatTime(song.duration)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="insight-panel">
            <h3>Now Playing</h3>
            <div className="insight-box">
              <p className="insight-label">Current mood</p>
              <strong>{currentSong.mood}</strong>
            </div>
            <div className="insight-box">
              <p className="insight-label">Playlist</p>
              <strong>{currentSong.playlist}</strong>
            </div>
            <div className="insight-box">
              <p className="insight-label">Playback</p>
              <strong>{isPlaying ? "Playing" : "Paused"}</strong>
            </div>
            <div className="insight-box">
              <p className="insight-label">Volume</p>
              <strong>{volume}%</strong>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}