import Link from "next/link";
import AreaHeader from "@/components/AreaHeader";

export default function NotFound() {
  return (
    <main>
      <AreaHeader title="Off the map" place="404" view={{ x: 120, y: 200 }}>
        There&apos;s nothing at this address.
      </AreaHeader>
      <div className="mx-auto w-full max-w-5xl px-5 py-14">
        <Link href="/" className="btn frame frame-btn">
          <span className="caret" aria-hidden="true" />
          Back to campus
        </Link>
      </div>
    </main>
  );
}
