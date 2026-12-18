/**
 * Reaction Grid Component
 * 
 * Decorative grid of reaction thumbnails for final CTA section
 */

export function ReactionGrid() {
  // Placeholder reactions with varied expressions and colors
  const reactions = [
    { emoji: '😮', gradient: 'from-pink-400 to-rose-400' },
    { emoji: '😄', gradient: 'from-yellow-400 to-orange-400' },
    { emoji: '🤔', gradient: 'from-blue-400 to-indigo-400' },
    { emoji: '😍', gradient: 'from-purple-400 to-pink-400' },
    { emoji: '🎉', gradient: 'from-green-400 to-teal-400' },
    { emoji: '😱', gradient: 'from-red-400 to-orange-400' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {reactions.map((reaction, index) => (
        <div
          key={index}
          className={`aspect-square bg-gradient-to-br ${reaction.gradient} rounded-xl overflow-hidden relative shadow-lg transform hover:scale-105 transition-transform duration-300`}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
          <div className="absolute inset-0 flex items-center justify-center text-6xl">
            {reaction.emoji}
          </div>
          {/* Play button overlay */}
          <div className="absolute bottom-3 right-3 w-10 h-10 bg-[#171A1E]/90 rounded-full flex items-center justify-center shadow-md">
            <svg className="w-5 h-5 text-brand-primary" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}
