import React, { useState } from 'react';
import type { Chapter, Track } from '../types';
import PlayIcon from './icons/PlayIcon';
import PauseIcon from './icons/PauseIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';

interface ChapterItemProps {
  chapter: Chapter;
  onPlayTrack: (track: Track) => void;
  currentTrack: Track | null;
  listenedTracks: Set<string>;
  level?: number;
}

const isTrackPlaying = (track: Track, currentTrack: Track | null) => {
  return currentTrack?.url === track.url;
};

// Padding classes map for Tailwind CSS JIT compiler to detect them
const paddingLeftClasses: { [key: number]: string } = {
  0: 'pl-4',
  1: 'pl-8',
  2: 'pl-12',
  3: 'pl-16',
  4: 'pl-20',
};

const TrackEntry: React.FC<{ track: Track; onPlayTrack: (track: Track) => void; isPlaying: boolean; isListened: boolean; level: number }> = ({ track, onPlayTrack, isPlaying, isListened, level }) => {
    const indentClass = paddingLeftClasses[level] || 'pl-24'; // Fallback for deep nesting
    return (
        <div className={`flex items-center justify-between pr-4 py-4 rounded-lg transition-colors duration-200 ${indentClass} ${isPlaying ? 'bg-yellow-900/50' : 'hover:bg-white/5'}`}>
            <span className={`flex-1 transition-colors ${isPlaying ? 'font-semibold' : ''} ${isPlaying || isListened ? 'text-yellow-400' : 'text-slate-300'}`}>
            {track.title}
            </span>
            <button
            onClick={() => onPlayTrack(track)}
            className="ml-4 flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-yellow-400 text-black hover:bg-yellow-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black/50 focus:ring-yellow-400 transition-transform transform hover:scale-110"
            aria-label={`Listen to ${track.title}`}
            >
            {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6" />}
            </button>
        </div>
    );
};

const ChapterItem: React.FC<ChapterItemProps> = ({ chapter, onPlayTrack, currentTrack, listenedTracks, level = 0 }) => {
  const [isOpen, setIsOpen] = useState(false);
  const hasSubChapters = chapter.subChapters && chapter.subChapters.length > 0;

  const toggleOpen = () => {
    if (hasSubChapters) {
      setIsOpen(!isOpen);
    }
  };

  const isChapterPlaying = !!chapter.url && isTrackPlaying(chapter, currentTrack);
  const isChapterListened = !!chapter.url && listenedTracks.has(chapter.url);
  const indentClass = paddingLeftClasses[level] || 'pl-24'; // Fallback for deep nesting

  const isMinorProphets = chapter.title === 'MINOR PROPHETS';
  const textStyleClass = level > 0
    ? `text-base ${isMinorProphets ? 'font-bold' : 'font-semibold'}`
    : 'text-lg font-semibold font-serif';

  const componentContent = (
    <>
      <div 
        className={`flex items-center pr-4 py-4 ${indentClass} ${hasSubChapters ? 'cursor-pointer' : ''}`}
        onClick={toggleOpen}
      >
        <div className="flex-1">
          <h2 className={`tracking-wide transition-colors ${isChapterPlaying || isChapterListened ? 'text-yellow-400' : 'text-slate-100'} ${textStyleClass}`}>{chapter.title}</h2>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={(e) => { if (chapter.url) { e.stopPropagation(); onPlayTrack(chapter); } }}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-black/30 text-yellow-400 hover:bg-black/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black/50 focus:ring-yellow-400 transition-transform transform hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-black/30 disabled:hover:scale-100"
            aria-label={`Listen to chapter: ${chapter.title}`}
            disabled={!chapter.url}
          >
            {isChapterPlaying ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
          </button>
          {hasSubChapters && (
            <ChevronDownIcon
              className={`w-6 h-6 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
            />
          )}
        </div>
      </div>

      {hasSubChapters && (
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-[3000px] border-t border-white/10' : 'max-h-0'}`}
        >
          <div className="bg-black/20">
            {chapter.subChapters?.map((subChapter: Chapter, index) => {
                const isContainer = subChapter.subChapters && subChapter.subChapters.length > 0;
                if (isContainer) {
                    return (
                        <ChapterItem
                            key={`${subChapter.title}-${index}`}
                            chapter={subChapter}
                            onPlayTrack={onPlayTrack}
                            currentTrack={currentTrack}
                            listenedTracks={listenedTracks}
                            level={level + 1}
                        />
                    );
                }
                return (
                    <TrackEntry
                        key={subChapter.url || `${subChapter.title}-${index}`}
                        track={subChapter}
                        onPlayTrack={onPlayTrack}
                        isPlaying={isTrackPlaying(subChapter, currentTrack)}
                        isListened={listenedTracks.has(subChapter.url)}
                        level={level + 1}
                    />
                );
            })}
          </div>
        </div>
      )}
    </>
  );
  
  const containerClasses = level > 0
    ? "bg-black/10 rounded-lg border border-white/5"
    : "bg-black/20 rounded-xl border border-white/10 overflow-hidden transition-shadow hover:shadow-lg hover:shadow-yellow-400/5";

  return (
    <div className={containerClasses}>
      {componentContent}
    </div>
  );
};

export default ChapterItem;