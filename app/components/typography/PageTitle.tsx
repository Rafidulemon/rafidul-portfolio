type TitleProps = {
  /** Small label above the heading. */
  eyebrow?: string;
  /** Plain part of the heading. */
  name: string;
  /** Highlighted (teal) part of the heading, shown after `name`. */
  highlight?: string;
  description?: string;
};

/** The page's main heading (h1), styled like the section headings across the site. */
const PageTitle = ({ eyebrow, name, highlight, description }: TitleProps) => (
  <div className="w-full text-center">
    {eyebrow && (
      <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
        {eyebrow}
      </span>
    )}
    <h1 className="mt-4 font-poppins text-[clamp(2rem,5vw+0.5rem,3rem)] font-bold leading-tight text-gray-900 dark:text-white">
      {name}
      {highlight && (
        <>
          {" "}
          <span className="bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent">
            {highlight}
          </span>
        </>
      )}
    </h1>
    {description && (
      <p className="mx-auto mt-3 max-w-2xl text-sm text-gray-600 dark:text-gray-400 md:text-base">
        {description}
      </p>
    )}
  </div>
);

export default PageTitle;
