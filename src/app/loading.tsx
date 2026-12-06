export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream">
      <div className="flex flex-col items-center gap-5">
        <p className="font-hand text-3xl text-djerba">Djerba Stays</p>
        <div className="h-px w-24 overflow-hidden rounded-full bg-djerba/15">
          <div className="h-full w-1/2 animate-[shimmer_1.4s_ease-in-out_infinite] rounded-full bg-djerba/50" />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-ink/35">Finding your way</p>
      </div>
    </div>
  );
}
