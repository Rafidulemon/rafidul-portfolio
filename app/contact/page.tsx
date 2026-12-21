import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/site";
import ContactForm from "../components/contact/ContactForm";
import ContactInfo from "../components/contact/ContactInfo";
import Link from "next/link";
import { MdArrowForward, MdWorkOutline } from "react-icons/md";
import { getContent } from "../lib/content/store";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  path: "/contact",
  description:
    "Get in touch with Md. Rafidul Islam for full-time roles, freelance projects and collaborations. Replies within 24 hours on business days.",
});

const ContactPage = async () => {
  const contact = await getContent("contact");

  return (
    <div className="w-full">
      <section aria-labelledby="contact-heading" className="mx-auto mt-4 w-full max-w-6xl md:mt-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-cyan-700 dark:text-cyan-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-500" />
            Contact
          </span>
          <h1
            id="contact-heading"
            className="mt-4 font-poppins text-4xl font-bold text-gray-900 dark:text-white md:text-5xl lg:text-6xl"
          >
            Let&apos;s build something{" "}
            <span className="bg-gradient-to-r from-cyan-500 to-teal-400 bg-clip-text text-transparent">
              together
            </span>
          </h1>
          <p className="mt-4 text-base text-gray-700 dark:text-gray-300 md:text-lg">
            Have a role, a project or an idea? Send a message and I&apos;ll get back to you soon.
          </p>
        </div>

        <Link
          href="/hire"
          className="group mx-auto mt-8 flex max-w-2xl items-center gap-4 rounded-2xl border border-cyan-500/40 bg-gradient-to-r from-cyan-500/15 to-teal-500/10 p-4 transition hover:border-cyan-500 hover:shadow-lg hover:shadow-cyan-500/10 md:p-5"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 text-2xl text-white">
            <MdWorkOutline />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-poppins font-semibold text-gray-900 dark:text-white">Hiring me for a role or project?</span>
            <span className="block text-sm text-gray-600 dark:text-gray-400">
              Interview me instead: ask your own questions, get answers from my real work, then send me the transcript.
            </span>
          </span>
          <MdArrowForward className="shrink-0 text-xl text-cyan-600 transition-transform group-hover:translate-x-1 dark:text-cyan-300" />
        </Link>

        <div className="mt-10 grid gap-8 min-[1024px]:grid-cols-[2fr_3fr] min-[1024px]:gap-10">
          <ContactInfo contact={contact} />
          <ContactForm />
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
