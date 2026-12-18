/**
 * Workflow Step Component
 * 
 * Visual step card for "How it works" section
 */

interface WorkflowStepProps {
  number: number;
  title: string;
  description: string;
  visual: 'browse' | 'choose' | 'customize' | 'export';
  showArrow?: boolean;
}

export function WorkflowStep({ number, title, description, visual, showArrow = false }: WorkflowStepProps) {
  return (
    <div className="flex items-center gap-6">
      <div className="flex-1">
        {/* Number Badge */}
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-brand-primary text-white flex items-center justify-center font-semibold text-lg flex-shrink-0">
            {number}
          </div>
          <div>
            <h3 className="heading-4 text-text-primary mb-1">{title}</h3>
            <p className="text-small text-text-secondary">{description}</p>
          </div>
        </div>

        {/* Visual */}
        <div className="bg-surface-default rounded-card border border-border-default overflow-hidden shadow-card">
          {visual === 'browse' && <BrowseVisual />}
          {visual === 'choose' && <ChooseVisual />}
          {visual === 'customize' && <CustomizeVisual />}
          {visual === 'export' && <ExportVisual />}
        </div>
      </div>

      {/* Arrow */}
      {showArrow && (
        <div className="hidden lg:block flex-shrink-0">
          <svg className="w-8 h-8 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </div>
      )}
    </div>
  );
}

function BrowseVisual() {
  return (
    <div className="p-4 bg-gradient-to-br from-surface-page to-surface-subtle">
      <div className="grid grid-cols-2 gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="aspect-[9/16] bg-gradient-to-br from-purple-200 via-blue-200 to-indigo-200 rounded-lg relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            <div className="absolute bottom-2 left-2 right-2">
              <div className="w-8 h-8 bg-[#171A1E]/90 rounded-full mx-auto flex items-center justify-center">
                <svg className="w-4 h-4 text-brand-primary" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2 bg-[#171A1E] rounded-lg px-3 py-2 border border-border-default">
        <svg className="w-4 h-4 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <div className="text-xs text-text-secondary">Search reactions...</div>
      </div>
    </div>
  );
}

function ChooseVisual() {
  return (
    <div className="p-6 bg-gradient-to-br from-surface-page to-surface-subtle flex items-center justify-center">
      <div className="relative">
        <div className="w-48 aspect-[9/16] bg-gradient-to-br from-pink-300 via-orange-200 to-yellow-200 rounded-xl shadow-card relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
          {/* Excited expression simulation */}
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-20 h-20 bg-[#171A1E]/30 rounded-full backdrop-blur-sm flex items-center justify-center">
            <div className="text-4xl">😮</div>
          </div>
          <div className="absolute bottom-4 left-4 right-4 bg-[#171A1E]/90 rounded-lg px-3 py-2 text-center">
            <div className="text-xs font-medium text-text-primary">Surprised reaction</div>
          </div>
        </div>
        {/* Cursor indicator */}
        <div className="absolute -right-2 -top-2 w-6 h-6 bg-brand-primary rounded-full border-2 border-white shadow-lg"></div>
      </div>
    </div>
  );
}

function CustomizeVisual() {
  return (
    <div className="p-4 bg-studio-background">
      <div className="bg-studio-panel rounded-lg p-3 border border-studio-border">
        <div className="aspect-[16/9] bg-gradient-to-br from-purple-900 to-indigo-900 rounded-lg relative overflow-hidden mb-3">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-brand-primary text-white px-4 py-2 rounded-lg font-bold transform -rotate-2 shadow-lg">
              Your Text
            </div>
          </div>
        </div>
        <div className="text-studio-text-secondary text-xs mb-2">Text Settings</div>
        <div className="bg-studio-elevated rounded px-2 py-1.5 text-studio-text-primary text-xs mb-2">
          Font: Inter
        </div>
        <div className="flex gap-1">
          <div className="w-6 h-6 bg-brand-primary rounded border border-studio-border"></div>
          <div className="w-6 h-6 bg-[#171A1E] rounded border border-studio-border"></div>
          <div className="w-6 h-6 bg-black rounded border border-studio-border"></div>
        </div>
      </div>
    </div>
  );
}

function ExportVisual() {
  return (
    <div className="p-6 bg-gradient-to-br from-success-light to-success/20 flex items-center justify-center">
      <div className="relative">
        <div className="w-48 aspect-[9/16] bg-gradient-to-br from-purple-900 to-indigo-900 rounded-xl shadow-elevated relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-brand-primary text-white px-4 py-2 rounded-lg font-bold">
              Your Text
            </div>
          </div>
        </div>
        {/* Success checkmark */}
        <div className="absolute -right-3 -bottom-3 w-16 h-16 bg-success rounded-full flex items-center justify-center shadow-lg border-4 border-white">
          <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
