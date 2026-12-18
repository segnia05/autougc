/**
 * Studio Mockup Component
 * 
 * Visual representation of the Tikreels Studio interface for marketing purposes.
 * This is a mockup for demonstration - not interactive.
 */

export function StudioMockup() {
  return (
    <div className="relative w-full">
      {/* Decorative curves in background */}
      <div className="absolute -top-8 -right-8 w-32 h-32 opacity-20">
        <svg viewBox="0 0 100 100" fill="none">
          <path
            d="M10 50 Q 30 20, 50 50 T 90 50"
            stroke="#B9573B"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      </div>

      {/* Studio Interface */}
      <div className="relative bg-studio-background rounded-2xl shadow-elevated overflow-hidden border border-studio-border transform rotate-1">
        {/* Top Bar */}
        <div className="bg-studio-panel border-b border-studio-border px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-error"></div>
              <div className="w-3 h-3 rounded-full bg-warning"></div>
              <div className="w-3 h-3 rounded-full bg-success"></div>
            </div>
            <span className="text-studio-text-primary text-sm font-medium ml-2">
              🎬 Tikreels
            </span>
          </div>
          <div className="text-studio-text-secondary text-xs">
            Saved • 00:16
          </div>
        </div>

        <div className="flex">
          {/* Left Sidebar */}
          <div className="bg-studio-panel border-r border-studio-border w-16 flex flex-col items-center py-4 gap-4">
            <div className="w-10 h-10 bg-studio-accent rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-studio-elevated transition-colors">
              <svg className="w-5 h-5 text-studio-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </div>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-studio-elevated transition-colors">
              <svg className="w-5 h-5 text-studio-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            </div>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-studio-elevated transition-colors">
              <svg className="w-5 h-5 text-studio-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col">
            {/* Canvas/Preview Area */}
            <div className="flex-1 bg-studio-background p-6 flex items-center justify-center">
              <div className="relative w-full max-w-sm aspect-[9/16] bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 rounded-lg overflow-hidden shadow-studio">
                {/* Simulated reaction video background */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 to-purple-500/30"></div>
                
                {/* Simulated person silhouette */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-64 bg-gradient-to-t from-indigo-900/80 to-transparent rounded-t-full"></div>
                
                {/* Text Overlay - "This is amazing!" */}
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 bg-brand-primary text-white px-6 py-3 rounded-lg font-bold text-lg shadow-lg transform -rotate-2">
                  This is amazing!
                </div>

                {/* Play button overlay */}
                <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center gap-2">
                  <button className="w-6 h-6 bg-[#171A1E] rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-black" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </button>
                  <div className="text-white text-xs">00:08 / 00:15</div>
                  <div className="flex-1 h-1 bg-[#171A1E]/30 rounded-full overflow-hidden">
                    <div className="h-full w-1/2 bg-[#171A1E] rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline Area */}
            <div className="bg-studio-timeline border-t border-studio-border p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="text-studio-text-primary text-xs font-medium">Timeline</div>
                <div className="flex-1"></div>
                <div className="text-studio-text-secondary text-xs">1x</div>
              </div>
              <div className="flex gap-1">
                {/* Timeline frames */}
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div
                    key={i}
                    className="flex-1 h-12 bg-studio-elevated rounded border border-studio-border overflow-hidden"
                  >
                    <div className="w-full h-full bg-gradient-to-br from-blue-500/20 to-purple-500/20"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel - Text Settings */}
          <div className="bg-studio-panel border-l border-studio-border w-72 p-4">
            <div className="text-studio-text-primary font-medium mb-4">Text Settings</div>
            
            {/* Font selector */}
            <div className="mb-3">
              <label className="text-studio-text-secondary text-xs mb-1 block">Font</label>
              <div className="bg-studio-elevated border border-studio-border rounded px-3 py-2 text-studio-text-primary text-sm">
                Inter
              </div>
            </div>

            {/* Text style buttons */}
            <div className="flex gap-2 mb-3">
              <button className="flex-1 bg-studio-elevated border border-studio-border rounded px-3 py-2 text-studio-text-primary text-sm font-bold hover:bg-studio-panel transition-colors">
                B
              </button>
              <button className="flex-1 bg-studio-elevated border border-studio-border rounded px-3 py-2 text-studio-text-primary text-sm italic hover:bg-studio-panel transition-colors">
                I
              </button>
            </div>

            {/* Color picker */}
            <div className="mb-3">
              <label className="text-studio-text-secondary text-xs mb-1 block">Color</label>
              <div className="flex gap-2">
                <div className="w-8 h-8 bg-brand-primary rounded border border-studio-border"></div>
                <div className="w-8 h-8 bg-[#171A1E] rounded border border-studio-border"></div>
                <div className="w-8 h-8 bg-black rounded border border-studio-border"></div>
              </div>
            </div>

            {/* Font size */}
            <div className="mb-3">
              <label className="text-studio-text-secondary text-xs mb-1 block">Size</label>
              <div className="bg-studio-elevated border border-studio-border rounded px-3 py-2 text-studio-text-primary text-sm">
                48
              </div>
            </div>

            {/* Position */}
            <div className="mb-3">
              <label className="text-studio-text-secondary text-xs mb-1 block">Position</label>
              <div className="grid grid-cols-3 gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                  <button
                    key={i}
                    className={`h-8 rounded border ${
                      i === 5
                        ? 'bg-studio-accent border-studio-accent'
                        : 'bg-studio-elevated border-studio-border hover:bg-studio-panel'
                    } transition-colors`}
                  ></button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
