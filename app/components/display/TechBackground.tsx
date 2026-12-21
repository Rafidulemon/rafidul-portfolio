const TechBackground = () => {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* animated grid */}
      <div className="absolute inset-0 opacity-70 [mask-image:radial-gradient(circle_at_center,_rgba(0,0,0,0.8),_transparent_70%)] dark:opacity-40">
        <div className="tech-grid absolute -inset-[45%] bg-[linear-gradient(90deg,_rgba(14,165,233,0.08)_1px,_transparent_1px),linear-gradient(0deg,_rgba(14,165,233,0.08)_1px,_transparent_1px)] dark:bg-[linear-gradient(90deg,_rgba(34,211,238,0.09)_1px,_transparent_1px),linear-gradient(0deg,_rgba(34,211,238,0.09)_1px,_transparent_1px)]" />
        <div className="tech-grid-alt absolute -inset-[55%] rotate-45 bg-[linear-gradient(90deg,_rgba(20,184,166,0.08)_1px,_transparent_1px),linear-gradient(0deg,_rgba(20,184,166,0.08)_1px,_transparent_1px)] dark:bg-[linear-gradient(90deg,_rgba(45,212,191,0.07)_1px,_transparent_1px),linear-gradient(0deg,_rgba(45,212,191,0.07)_1px,_transparent_1px)]" />
      </div>
    </div>
  );
};

export default TechBackground;
