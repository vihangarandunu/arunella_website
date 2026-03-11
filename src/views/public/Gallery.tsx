import { useState } from 'react';
import { cn } from '../../lib/utils';

const FILTERS = ['All Years', '2024/25', '2023/24', '2022/23', 'Musical Shows', 'School Visits', 'Dramas'];

const GALLERY_ITEMS = [
  { id: 1, emoji: '🎓', bg: 'from-[#fdecc8] to-[#f4a228]', span: 'col-span-1 row-span-1' },
  { id: 2, emoji: '📸', bg: 'from-[#cce0ff] to-[#4fb3e8]', span: 'col-span-2 row-span-2 md:col-span-2 md:row-span-2' },
  { id: 3, emoji: '🎵', bg: 'from-[#ffd0d0] to-[#e05c1a]', span: 'col-span-1 row-span-1' },
  { id: 4, emoji: '🏫', bg: 'from-[#d0ffd0] to-[#27ae60]', span: 'col-span-1 row-span-1' },
  { id: 5, emoji: '🎭', bg: 'from-[#f0d0ff] to-[#8e44ad]', span: 'col-span-1 row-span-1' },
  { id: 6, emoji: '🚌', bg: 'from-[#e0f2fe] to-[#0284c7]', span: 'col-span-2 row-span-1' },
  { id: 7, emoji: '🤝', bg: 'from-[#fef08a] to-[#ca8a04]', span: 'col-span-1 row-span-1' },
];

export default function Gallery() {
  const [activeFilter, setActiveFilter] = useState('All Years');

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 w-full">
      <div className="mb-10">
        <h1 className="text-4xl font-black font-serif text-gray-900 mb-2">Gallery & Events Archive</h1>
        <p className="text-gray-500">17 years of moments, memories and impact</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-10">
        {FILTERS.map(filter => (
          <button
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={cn(
              "px-5 py-2 rounded-full text-sm font-medium transition-colors border",
              activeFilter === filter 
                ? "bg-[#0D1B2A] text-white border-[#0D1B2A]" 
                : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[150px] md:auto-rows-[200px]">
        {GALLERY_ITEMS.map(item => (
          <div 
            key={item.id} 
            className={cn(
              "rounded-2xl bg-gradient-to-br flex items-center justify-center text-6xl md:text-8xl shadow-sm hover:shadow-xl transition-all hover:scale-[1.02] cursor-pointer",
              item.bg,
              item.span
            )}
          >
            <span className="drop-shadow-lg">{item.emoji}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
