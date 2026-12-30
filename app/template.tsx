/** Remounts on every navigation, which replays the area-change shutter. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="shutter" aria-hidden="true" />
      {children}
    </>
  );
}
