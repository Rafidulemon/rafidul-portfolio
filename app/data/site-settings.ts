import type { SiteSettings } from "@/types/content";

/** Defaults for admin → Site settings (used until that section is saved). */
export const siteSettingsDefaults: SiteSettings = {
  projects_shipped: "20+",
  client_markets: "JP · UK",
  hero_roles: [
    "Full-stack engineer",
    "AI product builder",
    "Next.js & TypeScript specialist",
    "React Native developer",
  ],
  languages: [
    { name: "Bengali", level: "Native" },
    { name: "English", level: "Fluent, daily work language" },
    { name: "Japanese", level: "Intermediate" },
  ],
  chat_questions: [
    {
      question: "What services do you offer?",
      answer:
        "AI features and chatbots, web apps and SaaS products, Shopify themes, mobile apps, Chrome extensions and APIs, plus SEO and GEO so you show up on Google and in AI answers. I build with Next.js, TypeScript and React Native, from UI/UX to production.\n\nSee them all on the [services page](/services).",
    },
    {
      question: "Can I hire you for contract work?",
      answer:
        "Yes! I take on full-time, contract and freelance work. The quickest way to start is to interview me: ask your own questions, get answers from my real work, then send me the transcript and I'll reply within 24 hours.\n\n[[hire]]",
    },
    {
      question: "Which recent projects are you proud of?",
      answer:
        "Raggie, an in-house AI assistant that lets a team chat with its own documents (RAG with LangChain and Pinecone); MoeGuide, a guide app with itineraries and location-based recommendations; and Suirikyou, an online assessment platform with certificates and payments.\n\nSee more on the [projects page](/projects).",
    },
    {
      question: "Do you have experience with AI integrations?",
      answer:
        "Absolutely. I have hands-on experience with OpenAI, LangChain, Pinecone, and custom RAG pipelines for production apps.",
    },
    {
      question: "How quickly can you start?",
      answer:
        "I can usually kick off within two weeks. Let me know the deliverables and we can align on a schedule.",
    },
  ],
  interview_starters: [
    { group: "Warm-up", question: "Tell me about yourself." },
    { group: "Experience", question: "Walk me through a project you're most proud of." },
    { group: "Experience", question: "Have you shipped AI or LLM features in production?" },
    { group: "Technical", question: "How would you structure a large Next.js app?" },
    { group: "Working style", question: "How do you work with remote teams in other time zones?" },
    { group: "Working style", question: "Why should we hire you?" },
  ],
  interview_follow_ups: [
    "Can you give a specific example?",
    "What exactly was your role there?",
    "What would you do differently next time?",
    "How would that apply to our team?",
  ],
};
