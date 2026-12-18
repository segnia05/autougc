export function StudioFrame() {
  return (
    <figure className="mx-auto w-full max-w-[280px]">
      <div className="rounded-[28px] border border-[#E6E1D8] bg-[#171A1E] p-3 shadow-[0_20px_50px_rgba(28,25,23,0.08)]">
        <div className="mb-3 flex items-center justify-between px-1">
          <p className="text-xs font-medium text-[#1C1917]">Studio</p>
          <p className="text-[11px] text-[#8A8178]">9:16</p>
        </div>
        <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-[#1C1917]">
          <div className="absolute inset-x-8 top-16 h-24 rounded-full bg-[#3F3A36]" />
          <div className="absolute inset-x-12 top-36 h-40 rounded-t-[80px] bg-[#292524]" />
          <div className="absolute left-1/2 top-[42%] w-[78%] -translate-x-1/2 rounded-lg bg-[#171A1E] px-3 py-2 text-center shadow-sm">
            <p className="text-[13px] font-semibold leading-5 text-[#1C1917]">Your line goes here</p>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] text-white/80">
            <span>0:02</span>
            <span>Export</span>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs leading-5 text-[#8A8178]">
        The Studio places your text on the clip. This frame is an example, not a video from the library.
      </figcaption>
    </figure>
  );
}
