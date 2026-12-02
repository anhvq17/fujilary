const ClientFooter = () => {
  return (
    <footer className="relative overflow-hidden bg-black text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 select-none whitespace-nowrap text-center text-[clamp(5rem,19vw,18rem)] font-bold leading-[0.75] tracking-[-0.08em] text-[#5f518e]/20"
      >
        ©FUJILARY
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 py-14 sm:px-10 sm:py-16 md:px-14 md:py-20">
        <div className="flex flex-col gap-10 sm:gap-12 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-3xl font-medium tracking-tight sm:text-4xl md:text-5xl">
              My personal salary tracker.
            </p>
            <p className="mt-3 text-base tracking-[0.18em] text-[#5f518e] sm:text-lg">
              Track. Review. Grow.
            </p>
          </div>

          <p className="text-sm font-medium tracking-tight text-white/70 sm:text-right">
            Built for personal progress.
          </p>
        </div>

        <div className="relative mt-14 border-t border-white/20 pt-5 text-sm text-white/60 sm:mt-16 sm:flex sm:items-center sm:justify-between">
          <p>© 2026 Fujilary. Powered by fujillll.</p>
          <p className="mt-2 text-[#5f518e] sm:mt-0">Private by design.</p>
        </div>
      </div>
    </footer>
  );
};

export default ClientFooter;
