/** What the interviewer sees about the candidate, built from the admin-managed content. */
export type CandidateProfile = {
  name: string;
  firstName: string;
  role: string;
  availability: string;
  location: string;
  timeZone: string;
  current: { role: string; company: string } | null;
  stats: { label: string; value: string }[];
  languages: string[];
  stack: string[];
  cv: string;
  links: { label: string; url: string }[];
};
