import type { Metadata } from "next";
import AreaHeader from "@/components/AreaHeader";
import Contact from "@/components/Contact";

const description = "Get in touch with Krish Patel by email, GitHub or LinkedIn.";

export const metadata: Metadata = {
  title: "Contact",
  description,
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact", description, url: "/contact" },
};

export default function ContactPage() {
  return (
    <main>
      <AreaHeader title="Contact" place="Brodhead Center, West Union" view={{ x: 310, y: 222 }}>
        Working on something interesting, or just want to say hi? The inbox is open.
      </AreaHeader>
      <div className="mx-auto w-full max-w-2xl px-5 py-14">
        <Contact />
      </div>
    </main>
  );
}
