import { DATA } from "@/data/resume";
import { Mail } from "lucide-react";

export default function ContactSection() {
  return (
    <section id="contact" className="home-chapter contact-end">
      <div className="relative flex flex-wrap items-end justify-between gap-7">
        <div>
          <h2 className="display-type text-4xl sm:text-5xl">Get in touch</h2>
          <p className="mt-3 max-w-md text-pretty leading-relaxed text-muted-foreground">
            I&apos;m open to conversations about software engineering, machine learning, research, and new opportunities.
          </p>
        </div>
        <a href={DATA.contact.social.email.url} className="action-primary">
          <Mail size={17} aria-hidden /> Send me an email
        </a>
      </div>
    </section>
  );
}
