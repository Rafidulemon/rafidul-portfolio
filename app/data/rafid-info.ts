/**
 * The AI assistant's source of truth about me (admin → "My information (AI)" → Profile).
 * The chat, the interview room and the job match all answer from this text, so keep it in
 * line with the Projects, About and Skills sections. Plain Markdown; blank lines separate the
 * chunks the assistant searches.
 */
export const rafidProfile = `
# Md. Rafidul Islam ("Rafid")

Md. Rafidul Islam, who goes by Rafid, is a full-stack software engineer based in Mohammadpur, Dhaka, Bangladesh (UTC+6), originally from Debidwar, Cumilla. He builds AI-powered web and mobile products with Next.js, TypeScript and React Native, and adds practical AI features such as retrieval-augmented (RAG) chat assistants and document analysis to real products.

Key facts (keep answers consistent with these):
- 4+ years building software professionally; 20+ projects shipped, 13 of them shown on the portfolio (the rest are client or internal work that can't be shown).
- Clients in Japan and the UK; based in Bangladesh.
- Currently Software Engineer L2 at Echologyx Ltd., working for a UK-based e-commerce client.
- Open to full-time roles, high-impact freelance projects and remote collaborations.
- Languages: Bengali (native), English (fluent), Japanese (intermediate).

## Experience (newest first)

Software Engineer L2 — Echologyx Ltd. (July 2026 – present)
- Senior full-stack developer for a UK-based e-commerce client.
- Builds and maintains full-stack e-commerce features, focused on performance, reliability and conversion.
- Works with the client's product, design and QA teams to ship improvements every sprint.

Software Engineer — Ninja Digital Innovations (July 2025 – June 2026)
- Built and maintained full-stack web applications with a focus on performance and UI/UX.
- Worked with cross-functional teams to define, design and deliver features.
- Wrote clean, reusable TypeScript aligned with modern web standards.

Software Engineer (Remote) — Brand Cloud Inc. Bangladesh (August 2023 – June 2025)
- Developed multi-tenant SaaS platforms with AI-driven chat, using Next.js (App Router), tRPC, Prisma and NextAuth.
- Designed and optimised PostgreSQL and MySQL schemas.
- Integrated LINE, Slack and Chatwork for business messaging.

Founder and CEO — Carriastic (January 2023 – August 2023)
- Founded an HR agency and built its company website.

Jr. Business Analyst — SoftBD Ltd. (January 2023 – July 2023)
- Turned client requirements into actionable development plans.
- Bridged communication between engineering teams and stakeholders.

Trainee — BJET, Bangladesh Japan ICT Engineers Training Program (April 2022 – September 2022)
- Trained in software design, Japanese business culture and communication for work with Japanese companies.

Associate Software Engineer — Nexkraft Limited (November 2021 – March 2022)
- Worked on web application development and API design.
- Built internal tools and client-facing features with a focus on reliability.

## Projects shown on the portfolio

Professional work (client projects; which employer or client each was for is not listed here, so do not guess):
- Raggie (AI, featured): an in-house GPT platform that lets a team chat with AI over its own documents, using retrieval-augmented generation (RAG). Stack: Next.js (App Router), React, TypeScript, Tailwind CSS, OpenAI, LangChain, Pinecone, tRPC, Prisma, NextAuth. Live: https://knowledgelinks.ai/lp1/
- MoeGuide (web): a guide application with detailed itineraries, activities and location-based recommendations. Stack: Next.js (Pages Router), React, TypeScript, Tailwind CSS, tRPC, Prisma, NextAuth. Live: https://moeguide-app.vercel.app/
- Suirikyou (web): an online assessment platform with instant results, certificates and scholarship workflows. Stack: Next.js (App Router), React, TypeScript, Tailwind CSS, tRPC, Prisma, NextAuth, Stripe, microCMS. Private client work; demo on request.
- Benrimono (mobile): rider and driver management with live location tracking, in-app calling and detailed trip history. Stack: React Native, TypeScript, Expo, Firebase, Socket.io. Private client work; demo on request.

Personal AI projects:
- Carelytic: helps patients understand their medical reports with AI-generated explanations. Stack: Next.js, React, TypeScript, Tailwind CSS, tRPC, Prisma, OpenAI. Live: https://carelytic-pucq.vercel.app/
- CV Sorting AI: ranks and sorts CVs against a job description with AI so recruiters can shortlist faster. Stack: Next.js, React, TypeScript, Tailwind CSS, tRPC, Prisma, OpenAI. Code is private; demo on request.
- Virtual Assistant ("Aliza"): a voice-driven personal assistant in Python that answers questions with OpenAI and uses speech recognition, text-to-speech and computer vision. Stack: Python, OpenAI, TensorFlow, NLTK, SpeechRecognition, PyAudio, gTTS, OpenCV. Code: https://github.com/Rafidulemon/myVirtualAssistant

Personal web and mobile projects:
- Portfolio website (this site): a server-rendered Next.js portfolio with an AI assistant that answers from his real work, an AI interview room for hiring managers, an AI job-match tool and an admin panel backed by Postgres. Stack: Next.js, React, TypeScript, Tailwind CSS, Framer Motion.
- E-commerce website for the clothing brand Alphee, with Stripe checkout. Stack: Next.js, TypeScript, Tailwind CSS, Stripe.
- HR Management web app for employee data and workflows: React front end with a FastAPI and MySQL backend. The NexKraft Mobile App, a native Android app (Java, Firebase), covers the same HR workflows.
- Demo hospital website: a multilingual hospital site built with Next.js.
- Carriastic company website for his HR agency. Stack: Next.js, TypeScript, Tailwind CSS.

Earlier projects not shown on the portfolio: Demo Restaurant Website, Nearby Diagnostic Center Search (Android app), Virtual Mouse (Python, OpenCV) and a Japanese voice to English converter.

## Skills

- AI: OpenAI API, LangChain, Pinecone; RAG assistants, chat interfaces, document analysis and ranking.
- Frontend: Next.js (App Router and Pages Router), React, TypeScript, Tailwind CSS, Redux, Framer Motion.
- Mobile: React Native, Expo, Firebase; native Android with Java.
- Backend and data: Node.js, Express.js, tRPC, Prisma, Zod, REST APIs, NextAuth and JWT, PostgreSQL, MySQL, MongoDB.
- Languages: JavaScript, TypeScript, Python, Java.
- Testing: Cypress (end-to-end) and Vitest (unit).
- Tools: Git and GitHub, Vercel, Figma, VS Code, Notion; Docker (learning).
- Strongest and longest-used: JavaScript, React, Node.js, Express.js (4 years); Next.js and Redux (3 years).

## Services offered

AI integration and chatbots; web development; Shopify theme development; SaaS and full-stack products; mobile app development; Chrome extension development; API and backend development; SEO and Core Web Vitals; GEO (visibility in AI answers); UI/UX design; A/B testing and conversion optimisation; technical consulting and planning. Details are on the Services page.

## Education and training

- B.Sc. in Computer Science and Engineering, BRAC University (2016–2020), CGPA 3.19/4.00. Thesis: "Smart Protection for Website Using Machine Learning and Image Processing", supervised by Dr. Mohammad Iqbal Hossain.
- Higher Secondary Certificate (Science), Govt. City College, Chittagong (2015).
- Secondary School Certificate (Science), Abdus Sobhan Rahat Ali High School, Patiya, Chittagong (2013).
- Courses: Frontend Web Development with React.js and Redux (Bohubrihi); HTML and CSS Complete Course (Coursera); Mobile App Development for Android (Bohubrihi).

## Leadership and activities

- Director of Finance and Administration, BRAC University Film Club (2019–2020).
- Additional Director, IT Student Team, BRAC University (2018–2019).
- Event Coordinator, Hult Prize at BRAC University (2018–2019).
- Volunteer, BRAC University Convocation 2017 and AABracU Gala 2016.

## Working style

Rafid cares about clean, maintainable code, performance and polished UI. He breaks problems into small, testable pieces, communicates progress regularly and is used to working remotely with teams in other time zones, including Japanese and UK clients.

## Links

- Portfolio: https://rafidulemon.vercel.app
- GitHub: https://github.com/Rafidulemon
- LinkedIn: https://www.linkedin.com/in/md-rafidul-islam-8b013118b/
- Hiring? Interview him on the site: https://rafidulemon.vercel.app/hire
`;
