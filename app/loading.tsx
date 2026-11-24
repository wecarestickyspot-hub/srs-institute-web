export default function Loading() {
  return (
    <div className="flex-grow min-h-[60vh] flex flex-col items-center justify-center py-20 px-4 bg-[#faf9f6]">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-4 border-[#c59b27]/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-[#c59b27] border-t-transparent animate-spin"></div>
        </div>
        <div className="text-center">
          <p className="font-heading font-extrabold text-[#0a1128] text-base">
            SRS Computer Institute
          </p>
          <p className="text-xs text-[#8c6a0f] font-semibold tracking-wider uppercase mt-0.5">
            Loading Content...
          </p>
        </div>
      </div>
    </div>
  );
}
