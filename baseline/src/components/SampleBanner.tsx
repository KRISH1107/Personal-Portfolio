export function SampleBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="mb-4 rounded-xl border border-line bg-[#f7efe2] px-3 py-2 text-sm text-warn">
      A sample week is loaded so the charts and coach have something to read. Clear it on the Goals page before you start your own log.
    </p>
  );
}
