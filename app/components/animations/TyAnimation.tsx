"use client";

import { TypeAnimation } from "react-type-animation";

/** Rotating role line under the hero name. Decorative: the static text is in the page for crawlers and screen readers. */
const ROLES = [
  "Full-stack engineer",
  2000,
  "AI product builder",
  1500,
  "Next.js & TypeScript specialist",
  1500,
  "React Native developer",
  1500,
];

const TyAnimation = () => (
  <TypeAnimation
    sequence={ROLES}
    wrapper="span"
    speed={50}
    repeat={Infinity}
    preRenderFirstString
    aria-hidden
  />
);

export default TyAnimation;
