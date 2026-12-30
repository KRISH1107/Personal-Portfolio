import AreaHeader from "@/components/AreaHeader";
import Contact from "@/components/Contact";

export default function ContactSection() {
  return (
    <section id="contact" className="world-section" aria-labelledby="contact-title">
      <AreaHeader id="contact-title" title="Contact" place="Brodhead Center" view={{ x: 310, y: 222 }}>
        Working on something interesting, or just want to say hi? The inbox is open.
      </AreaHeader>
      <div className="mx-auto w-full max-w-2xl px-5 py-14">
        <Contact />
      </div>
    </section>
  );
}
