import Link from "next/link";
import { MdArrowForward } from "react-icons/md";
import SmartImage from "../display/SmartImage";

/** "Written by" card at the end of each post: who wrote it and where to see their work. */
export default function AuthorBox({ name, role, bio }: { name: string; role: string; bio: string }) {
  return (
    <aside
      aria-label="About the author"
      className="mt-10 flex flex-col gap-4 rounded-3xl border border-black/10 bg-white/70 p-5 backdrop-blur dark:border-white/10 dark:bg-white/[0.04] sm:flex-row sm:items-start md:p-6"
    >
      <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-2 ring-cyan-500/30">
        <SmartImage src="portfolio/images/about-photo.jpg" alt={`Photo of ${name}`} fill sizes="64px" className="object-cover object-top" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-widest text-gray-500 dark:text-gray-400">Written by</p>
        <p className="mt-0.5 font-poppins text-lg font-semibold text-gray-900 dark:text-white">
          <Link href="/about" rel="author" className="hover:text-cyan-700 dark:hover:text-cyan-300">
            {name}
          </Link>
        </p>
        <p className="text-sm text-cyan-700 dark:text-cyan-300">{role}</p>
        {bio && <p className="mt-2 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{bio}</p>}
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
          <Link href="/about" className="text-cyan-700 hover:underline dark:text-cyan-300">
            About me
          </Link>
          <Link href="/projects" className="text-cyan-700 hover:underline dark:text-cyan-300">
            My projects
          </Link>
          <Link href="/hire" className="inline-flex items-center gap-1 text-cyan-700 hover:underline dark:text-cyan-300">
            Hiring? Interview me <MdArrowForward />
          </Link>
        </div>
      </div>
    </aside>
  );
}
