import React, { useState, useCallback, useEffect } from 'react';
import type { Track } from './types';
import { BOOK_TITLE, BOOK_SUBTITLE, BOOK_DATA } from './constants';
import Header from './components/Header';
import TableOfContents from './components/TableOfContents';
import AudioPlayer from './components/AudioPlayer';

const LISTENED_TRACKS_KEY = 'ethiopianBibleAudioCompanion_listenedTracks';

const App: React.FC = () => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [listenedTracks, setListenedTracks] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const storedData = localStorage.getItem(LISTENED_TRACKS_KEY);
      if (storedData) {
        setListenedTracks(new Set(JSON.parse(storedData)));
      }
    } catch (error) {
      console.error("Failed to load listened tracks from localStorage", error);
    }
  }, []);

  const handlePlayTrack = useCallback((track: Track) => {
    if (track.url && currentTrack?.url !== track.url) {
      setCurrentTrack(track);
    }
  }, [currentTrack]);

  const handleTrackListened = useCallback((url: string) => {
    setListenedTracks(prev => {
      const newSet = new Set(prev);
      newSet.add(url);
      try {
        localStorage.setItem(LISTENED_TRACKS_KEY, JSON.stringify(Array.from(newSet)));
      } catch (error) {
        console.error("Failed to save listened tracks to localStorage", error);
      }
      return newSet;
    });
  }, []);

  return (
    <div className="min-h-screen font-sans text-slate-300 antialiased">
      <Header title={BOOK_TITLE} subtitle={BOOK_SUBTITLE} />
      <main className="container mx-auto p-4 sm:p-6 md:p-8 max-w-3xl pb-40"> {/* Padding bottom to avoid overlap with player */}
        <TableOfContents 
          chapters={BOOK_DATA} 
          onPlayTrack={handlePlayTrack} 
          currentTrack={currentTrack} 
          listenedTracks={listenedTracks}
        />
      </main>
      <AudioPlayer 
        track={currentTrack} 
        onTrackEnd={() => setCurrentTrack(null)}
        onTrackListened={handleTrackListened}
      />
    </div>
  );
};

export default App;