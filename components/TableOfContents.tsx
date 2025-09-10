
import React from 'react';
import type { Chapter, Track } from '../types';
import ChapterItem from './ChapterItem';

interface TableOfContentsProps {
  chapters: Chapter[];
  onPlayTrack: (track: Track) => void;
  currentTrack: Track | null;
  listenedTracks: Set<string>;
}

const TableOfContents: React.FC<TableOfContentsProps> = ({ chapters, onPlayTrack, currentTrack, listenedTracks }) => {
  if (chapters.length === 0) {
    return (
      <div className="text-center py-10 px-6 bg-black/20 rounded-xl border border-white/10 mt-10">
        <h3 className="text-xl font-semibold text-slate-200 font-serif">Content is Being Prepared</h3>
        <p className="mt-2 text-slate-400">The audio chapters for the book will appear here soon.</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-3">
      {chapters.map((chapter, index) => (
        <ChapterItem 
          key={`${chapter.title}-${index}`} 
          chapter={chapter} 
          onPlayTrack={onPlayTrack} 
          currentTrack={currentTrack} 
          listenedTracks={listenedTracks}
        />
      ))}
    </div>
  );
};

export default TableOfContents;