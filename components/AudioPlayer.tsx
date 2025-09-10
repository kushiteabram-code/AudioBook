

import React, { useRef, useState, useEffect } from 'react';
import type { Track } from '../types';
import PlayIcon from './icons/PlayIcon';
import PauseIcon from './icons/PauseIcon';
import MusicNoteIcon from './icons/MusicNoteIcon';

interface AudioPlayerProps {
  track: Track | null;
  onTrackEnd: () => void;
  onTrackListened: (url: string) => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ track, onTrackEnd, onTrackListened }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio && track?.url) {
      if (audio.src !== track.url) {
        audio.src = track.url;
        setDuration(0);
        setCurrentTime(0);
      }
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch(e => {
        console.error("Error playing audio:", e);
        setIsPlaying(false);
      });
    } else if (audio && !track) {
        audio.pause();
        audio.src = '';
        setIsPlaying(false);
    }
  }, [track]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch(e => {
        console.error("Error resuming audio:", e);
        setIsPlaying(false);
      });
    }
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (audio) {
      setCurrentTime(audio.currentTime);
      // Mark as listened if >80% played
      if (track?.url && duration > 0 && audio.currentTime / duration > 0.8) {
        onTrackListened(track.url);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };
  
  const handleEnded = () => {
    setIsPlaying(false);
    if (track?.url) {
      onTrackListened(track.url);
    }
    onTrackEnd();
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    const progressBar = progressBarRef.current;
    if (audio && progressBar && duration > 0) {
        const rect = progressBar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        const percentage = Math.max(0, Math.min(1, clickX / width));
        const newTime = duration * percentage;
        
        if (isFinite(newTime)) {
            audio.currentTime = newTime;
            setCurrentTime(newTime);
        }
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!track) {
    return null;
  }

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-yellow-400/20 shadow-lg shadow-black">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 max-w-3xl">
        <div className="flex items-center h-[72px]">
          <div className="flex items-center space-x-4 min-w-0 flex-1">
            <div className="flex-shrink-0 w-12 h-12 bg-yellow-400/10 rounded-lg flex items-center justify-center">
                <MusicNoteIcon className="w-8 h-8 text-yellow-400"/>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-yellow-400 truncate" title={track.title}>{track.title}</p>
              <p className="text-xs text-slate-400">Audio Companion</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 pl-4">
             <button
              onClick={togglePlayPause}
              className="w-12 h-12 flex items-center justify-center rounded-full bg-yellow-400 text-black hover:bg-yellow-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-yellow-400 transition-transform transform hover:scale-110"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2 pb-3 -mt-3">
            <span className="text-xs font-mono text-slate-400 w-10 text-center">{formatTime(currentTime)}</span>
            <div 
              ref={progressBarRef}
              onClick={handleProgressBarClick}
              className="w-full bg-slate-700 rounded-full h-1.5 cursor-pointer group"
            >
                <div 
                  className="bg-yellow-400 h-1.5 rounded-full relative" 
                  style={{ width: `${progressPercentage}%` }}
                >
                    <div className="absolute right-0 top-1/2 -mt-1.5 w-3 h-3 rounded-full bg-yellow-300 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
            </div>
            <span className="text-xs font-mono text-slate-400 w-10 text-center">{formatTime(duration)}</span>
        </div>
      </div>
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        // FIX: Cast event target to HTMLAudioElement to access the 'error' property.
        onError={(e) => console.error("Audio error:", (e.target as HTMLAudioElement).error)}
      />
    </div>
  );
};

export default AudioPlayer;
