import React, { useState, useEffect, useRef } from 'react';

// ==========================================================================
// All 13 Songs with Cleaned Titles & Artists
// ==========================================================================
const TRACKS = [
  {
    id: 'K3xfnBCDBtA',
    title: 'Lady Killer Romeo',
    artist: 'Jeet Gannguli & Akriti Kakar',
    thumbnail: 'https://img.youtube.com/vi/K3xfnBCDBtA/hqdefault.jpg'
  },
  {
    id: 'AubPSTJLf5g',
    title: 'O Madhu',
    artist: 'Kunal Ganjawala & Shreya Ghoshal',
    thumbnail: 'https://img.youtube.com/vi/AubPSTJLf5g/hqdefault.jpg'
  },
  {
    id: 'E8hzzBDM_Mc',
    title: 'Bhojo Gourango (ভজ গৌরাঙ্গ)',
    artist: 'Jeet Gannguli & Haricharan',
    thumbnail: 'https://img.youtube.com/vi/E8hzzBDM_Mc/hqdefault.jpg'
  },
  {
    id: 'V32Xi0hq2P8',
    title: 'Mon Mane Na (মন মানে না)',
    artist: 'Zubeen Garg & June Banerjee',
    thumbnail: 'https://img.youtube.com/vi/V32Xi0hq2P8/hqdefault.jpg'
  },
  {
    id: 'MCTeyUeHDyM',
    title: 'Mala Re (মালা রে)',
    artist: 'Jeet Gannguli',
    thumbnail: 'https://img.youtube.com/vi/MCTeyUeHDyM/hqdefault.jpg'
  },
  {
    id: 'tx8WWwTPCCo',
    title: 'Eshechi Toke Niye',
    artist: 'Arijit Singh & Shreya Ghoshal',
    thumbnail: 'https://img.youtube.com/vi/tx8WWwTPCCo/hqdefault.jpg'
  },
  {
    id: 'a0ZwJJSlxC8',
    title: 'Khoka Babu',
    artist: 'Dev',
    thumbnail: 'https://img.youtube.com/vi/a0ZwJJSlxC8/hqdefault.jpg'
  },
  {
    id: 'ChlLOXkRJtg',
    title: 'Egiye De',
    artist: 'Arijit Singh & Madhubanti Bagchi',
    thumbnail: 'https://img.youtube.com/vi/ChlLOXkRJtg/hqdefault.jpg'
  },
  {
    id: '9YDXceWWBwc',
    title: 'Khela Hobe',
    artist: 'Dev & Arindom',
    thumbnail: 'https://img.youtube.com/vi/9YDXceWWBwc/hqdefault.jpg'
  },
  {
    id: 'DZ_3kZTqMSI',
    title: 'Tumpa (Rest In Prem)',
    artist: 'Kayan, Arabinda & Abhishek',
    thumbnail: 'https://img.youtube.com/vi/DZ_3kZTqMSI/hqdefault.jpg'
  },
  {
    id: 'ySQXHuYowbc',
    title: 'Na Re Na',
    artist: 'Jeet Gannguli & Shreya Ghoshal',
    thumbnail: 'https://img.youtube.com/vi/ySQXHuYowbc/hqdefault.jpg'
  },
  {
    id: 'r6Eei81SuqE',
    title: 'JUMP',
    artist: 'Dev & Jeet Gannguli',
    thumbnail: 'https://img.youtube.com/vi/r6Eei81SuqE/hqdefault.jpg'
  },
  {
    id: 'Cr_pT22ENLE',
    title: 'Maloti Masi',
    artist: 'Dev & Shreya Ghoshal',
    thumbnail: 'https://img.youtube.com/vi/Cr_pT22ENLE/hqdefault.jpg'
  }
];

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [timeString, setTimeString] = useState('00:00:00 AM');
  const [isPlayerReady, setIsPlayerReady] = useState(false);

  const playerRef = useRef(null);
  const progressTimerRef = useRef(null);
  const prevVolumeRef = useRef(80);
  const dragSeekingRef = useRef(false);

  const currentTrack = TRACKS[currentTrackIndex];

  // ==========================================================================
  // Header clock & dynamic visitors updater
  // ==========================================================================
  useEffect(() => {
    // Clock loop
    const clockInterval = setInterval(() => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      const hoursStr = String(hours).padStart(2, '0');
      setTimeString(`${hoursStr}:${minutes}:${seconds} ${ampm}`);
    }, 1000);

    return () => {
      clearInterval(clockInterval);
    };
  }, []);

  // ==========================================================================
  // YouTube IFrame API Script loader & Initializer
  // ==========================================================================
  useEffect(() => {
    // Load YouTube API script
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    // Set callback
    window.onYouTubeIframeAPIReady = initializeYTPlayer;
    if (window.YT && window.YT.Player) {
      initializeYTPlayer();
    }

    return () => {
      stopProgressLoop();
    };
  }, []);

  const initializeYTPlayer = () => {
    if (playerRef.current) return;

    playerRef.current = new window.YT.Player('yt-player-iframe', {
      height: '1px',
      width: '1px',
      videoId: TRACKS[currentTrackIndex].id,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        rel: 0,
        modestbranding: 1,
        iv_load_policy: 3
      },
      events: {
        onReady: (e) => {
          setIsPlayerReady(true);
          e.target.setVolume(volume);
        },
        onStateChange: handlePlayerStateChange,
        onError: (e) => {
          console.error('YouTube Player Error:', e.data);
          // Advance to next song on error
          setTimeout(handleNext, 2000);
        }
      }
    });
  };

  const handlePlayerStateChange = (event) => {
    // States: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (cued)
    if (event.data === window.YT.PlayerState.PLAYING) {
      setIsPlaying(true);
      setDuration(playerRef.current.getDuration() || 0);
      startProgressLoop();
    } else if (event.data === window.YT.PlayerState.PAUSED || event.data === window.YT.PlayerState.CUED) {
      setIsPlaying(false);
      stopProgressLoop();
    } else if (event.data === window.YT.PlayerState.ENDED) {
      setIsPlaying(false);
      stopProgressLoop();
      handleNext();
    }
  };

  // ==========================================================================
  // Timer loops for Seek position
  // ==========================================================================
  const startProgressLoop = () => {
    stopProgressLoop();
    progressTimerRef.current = setInterval(() => {
      if (playerRef.current && !dragSeekingRef.current) {
        const time = playerRef.current.getCurrentTime() || 0;
        setCurrentTime(time);
      }
    }, 250);
  };

  const stopProgressLoop = () => {
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  // ==========================================================================
  // Controls click handlers
  // ==========================================================================
  const handlePlayPause = () => {
    if (!isPlayerReady || !playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  };

  const handleNext = () => {
    if (!playerRef.current) return;
    setCurrentTrackIndex((prev) => {
      const nextIdx = (prev + 1) % TRACKS.length;
      loadTrack(nextIdx);
      return nextIdx;
    });
  };

  const handlePrev = () => {
    if (!playerRef.current) return;
    setCurrentTrackIndex((prev) => {
      const prevIdx = (prev - 1 + TRACKS.length) % TRACKS.length;
      loadTrack(prevIdx);
      return prevIdx;
    });
  };

  const loadTrack = (index) => {
    setCurrentTime(0);
    if (playerRef.current) {
      playerRef.current.loadVideoById(TRACKS[index].id);
      playerRef.current.playVideo();
    }
  };

  const handleTrackSelect = (index) => {
    setCurrentTrackIndex(index);
    loadTrack(index);
    setIsDrawerOpen(false);
  };

  // Seek bar events
  const handleSeekChange = (e) => {
    if (!playerRef.current) return;
    const pct = parseFloat(e.target.value);
    const targetTime = (pct / 100) * duration;
    setCurrentTime(targetTime);
    playerRef.current.seekTo(targetTime, true);
    dragSeekingRef.current = false;
  };

  const handleSeekInput = (e) => {
    dragSeekingRef.current = true;
    const pct = parseFloat(e.target.value);
    const targetTime = (pct / 100) * duration;
    setCurrentTime(targetTime);
  };

  // Volume slider events
  const handleVolumeChange = (e) => {
    const vol = parseInt(e.target.value);
    setVolume(vol);
    prevVolumeRef.current = vol;
    if (playerRef.current) {
      playerRef.current.setVolume(vol);
      if (vol > 0 && isMuted) {
        playerRef.current.unMute();
        setIsMuted(false);
      }
    }
  };

  const handleMuteToggle = () => {
    if (!playerRef.current) return;
    if (isMuted) {
      playerRef.current.unMute();
      playerRef.current.setVolume(prevVolumeRef.current);
      setVolume(prevVolumeRef.current);
      setIsMuted(false);
    } else {
      playerRef.current.mute();
      setVolume(0);
      setIsMuted(true);
    }
  };

  // Keyboard hotkeys
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (document.activeElement.tagName === 'INPUT') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handlePlayPause();
      } else if (e.code === 'ArrowRight') {
        if (playerRef.current) {
          const cur = playerRef.current.getCurrentTime();
          playerRef.current.seekTo(cur + 10, true);
        }
      } else if (e.code === 'ArrowLeft') {
        if (playerRef.current) {
          const cur = playerRef.current.getCurrentTime();
          playerRef.current.seekTo(Math.max(0, cur - 10), true);
        }
      } else if (e.key.toLowerCase() === 'm') {
        handleMuteToggle();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPlaying, isMuted, isPlayerReady]);

  // Formatting helpers
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${String(mins).padStart(2, '0')}:${String(remainingSecs).padStart(2, '0')}`;
  };

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <>
      {/* Cinematic Background & Vignette */}
      <div className="bg-container">
        <div className="bg-overlay"></div>
        <div className="grid-overlay"></div>
      </div>

      {/* Header Bar */}
      <header className="app-header">
        <div className="header-left">
          <div className="digital-clock">{timeString}</div>
        </div>
        <div className="header-right">
          <a href="https://www.youtube.com/playlist?list=PLy8s2KgA_v6hNV60ONdCTaLm4PIpJIF9E" target="_blank" rel="noopener noreferrer" className="header-link playlist-link" id="ytplaylist-link">
            Playlist
            <svg className="icon-link" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        </div>
      </header>

      {/* Hidden YouTube Player Iframe Target */}
      <div id="yt-player-container">
        <div id="yt-player-iframe"></div>
      </div>

      {/* Music Player Dock (Compact saloon-style) */}
      <div className={`player-dock ${isPlaying ? 'playing-state' : ''}`}>

        {/* Progress Bar Fill positioned right on top border of dock */}
        <div className="progress-container">
          <input
            type="range"
            id="progress-slider"
            min="0"
            max="100"
            value={progressPct}
            step="0.05"
            onInput={handleSeekInput}
            onChange={handleSeekChange}
          />
          <div className="progress-bar-fill" style={{ width: `${progressPct}%` }}></div>
        </div>

        <div className="player-inner">

          {/* Left: Album cover & Titles */}
          <div className="player-left">
            <div className="thumbnail-wrapper">
              <img
                src={currentTrack.thumbnail}
                alt={currentTrack.title}
                className={`album-art ${isPlaying ? 'spinning' : 'paused'}`}
              />
              <div className="music-bars">
                <span className="bar"></span>
                <span className="bar"></span>
                <span className="bar"></span>
                <span className="bar"></span>
              </div>
            </div>
            <div className="song-info">
              <div className="marquee-wrapper">
                <h3 className={`song-title ${currentTrack.title.length > 20 ? 'marquee-active' : ''}`}>
                  {currentTrack.title}
                </h3>
              </div>
              <span className="song-artist">{currentTrack.artist}</span>
            </div>
          </div>

          {/* Center: Playback Progress times and Playback controls */}
          <div className="player-center">
            <button className="control-btn" onClick={handlePrev} title="Previous Track">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6L18 6v12z" /></svg>
            </button>
            <button className="control-btn play-btn" onClick={handlePlayPause} title="Play / Pause">
              {!isPlaying ? (
                <svg id="play-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              ) : (
                <svg id="pause-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
              )}
            </button>
            <button className="control-btn" onClick={handleNext} title="Next Track">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 18V6l8.5 6zm9-12h2v12h-2z" /></svg>
            </button>

            <div className="time-display">
              <span>{formatTime(currentTime)}</span>
              <span className="time-separator">/</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right: Volume & Drawer menu */}
          <div className="player-right">
            {/* Volume bar expands on hover */}
            <div className="volume-container">
              <button className="control-btn utility-btn" onClick={handleMuteToggle} title="Mute / Unmute">
                {isMuted || volume === 0 ? (
                  <svg id="volume-muted" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" /></svg>
                ) : (
                  <svg id="volume-high" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" /></svg>
                )}
              </button>
              <div className="volume-slider-wrapper">
                <input
                  type="range"
                  id="volume-slider"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={handleVolumeChange}
                />
                <div className="volume-slider-fill" style={{ width: `${volume}%` }}></div>
              </div>
            </div>

            <button className="control-btn utility-btn" onClick={() => setIsDrawerOpen(!isDrawerOpen)} title="Show Playlist">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 10h12v2H4zm0-4h12v2H4zm0 8h8v2H4zm10 0v6l5-3z" /></svg>
            </button>
          </div>

        </div>
      </div>

      {/* Playlist Drawer (frosted sliding panel) */}
      <div className={`playlist-drawer ${isDrawerOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <h3>Track List</h3>
          <button className="close-drawer" onClick={() => setIsDrawerOpen(false)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div className="drawer-body">
          <ul className="playlist-tracks">
            {TRACKS.map((track, idx) => (
              <li
                key={track.id}
                className={`track-item ${idx === currentTrackIndex ? 'active' : ''}`}
                onClick={() => handleTrackSelect(idx)}
              >
                <div className="track-item-left">
                  <span className="track-index">{String(idx + 1).padStart(2, '0')}</span>
                  <div className="track-details">
                    <span className="track-title">{track.title}</span>
                    <span className="track-artist">{track.artist}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
