import Link from "next/link";

const links = [
  { href: "/", label: "Today" },
  { href: "/train", label: "Train" },
  { href: "/eat", label: "Eat" },
  { href: "/progress", label: "Progress" },
  { href: "/coach", label: "Coach" },
  { href: "/library", label: "Library" },
  { href: "/settings", label: "Goals" },
];

export function AppShell({
  children,
  name,
}: {
  children: React.ReactNode;
  name: string;
}) {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col overflow-x-hidden px-4 pb-28 pt-6 sm:px-6">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Baseline</p>
          <h1 className="text-3xl font-semibold tracking-tight">Training and food log</h1>
          <p className="mt-1 text-sm text-muted">Signed in as {name}</p>
        </div>
        <nav className="hidden gap-2 sm:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-line bg-card px-3 py-1.5 text-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-card/95 px-2 py-2 sm:hidden">
        <div className="mx-auto flex max-w-5xl justify-between gap-1 overflow-x-auto">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-full px-2 py-1 text-xs">
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={`min-w-0 rounded-2xl border border-line bg-card p-4 ${className}`}>{children}</section>;
}
