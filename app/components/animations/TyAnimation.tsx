"use client";

import { TypeAnimation } from "react-type-animation";

/**
 * Rotating role line under the hero name (admin → Site settings). Decorative: the static text
 * is in the page for crawlers and screen readers.
 */
const TyAnimation = ({ roles }: { roles: string[] }) => (
  <TypeAnimation
    // The first role stays a little longer.
    sequence={roles.flatMap((role, i) => [role, i === 0 ? 2000 : 1500])}
    wrapper="span"
    speed={50}
    repeat={Infinity}
    preRenderFirstString
    aria-hidden
  />
);

export default TyAnimation;
