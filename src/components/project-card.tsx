import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

interface Props {
  title: string;
  href?: string;
  description: string;
  dates: string;
  tags: readonly string[];
  image?: string;
  video?: string;
  links?: readonly {
    icon: React.ReactNode;
    type: string;
    href: string;
  }[];
  className?: string;
}

export function ProjectCard({
  title,
  href,
  description,
  dates,
  tags,
  image,
  video,
  links,
  className,
}: Props) {
  const destination = href && href !== "#" ? href : undefined;

  return (
    <article className={cn("project-entry group flex h-full flex-col overflow-hidden border-b border-border", className)}>
      <div className="relative aspect-16/9 overflow-hidden rounded-xl border border-border bg-muted">
        {video ? (
          <video src={video} controls playsInline className="size-full object-cover" />
        ) : image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 76rem) 34rem, (min-width: 40rem) 50vw, 100vw"
            className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 py-4 sm:py-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="text-sm text-muted-foreground">{dates}</p>
            <span className="experience-label engineering-accent">Engineering</span>
          </div>
          <h3 className="display-type mt-1 text-2xl">
            {destination ? (
              <Link href={destination} className="experience-link inline-flex items-center gap-2 rounded-sm hover:text-primary">
                {title}
              </Link>
            ) : title}
          </h3>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag}><Badge variant="outline" className="border-border">{tag}</Badge></li>
          ))}
        </ul>
        {!!links?.length && (
          <ul className="flex flex-wrap gap-4 border-t pt-3">
            {links.map((item) => (
              <li key={item.href + item.type}>
                <Link href={item.href} className="nav-link inline-flex items-center gap-1.5 text-sm font-medium" aria-label={`${title} ${item.type}`}>
                  {item.icon}{item.type}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
