import React, { useEffect, useRef, useState } from "react";
import content from "./content.json";

const { profile, experience, projects, education, skills } = content;
const navigation = [
  { id: "experience", label: "经历" },
  { id: "work", label: "项目" },
  { id: "stack", label: "技能" },
  { id: "education", label: "教育与成果" },
  { id: "contact", label: "联系" },
];

function GitHubLink({ children = "GitHub", className = "" }) {
  return (
    <a className={`button ${className}`.trim()} href={profile.github} target="_blank" rel="noopener noreferrer">
      <svg className="github-icon" aria-hidden="true">
        <use href={`${import.meta.env.BASE_URL}icons.svg#github`} />
      </svg>
      {children} <span aria-hidden="true">↗</span>
    </a>
  );
}

function Header({ activeSection, scrolled }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onEscape(event) {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [menuOpen]);

  function closeMenu() {
    if (menuOpen) menuRef.current?.focus({ preventScroll: true });
    setMenuOpen(false);
  }

  return (
    <header className={`site-header${scrolled ? " scrolled" : ""}`}>
      <div className="shell header-inner">
        <a className="brand" href="#top" aria-label="回到顶部" onClick={closeMenu}>
          <strong>WYH</strong><span>Portfolio</span>
        </a>
        <button
          ref={menuRef}
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
          aria-expanded={menuOpen}
          aria-controls="navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span /><span />
        </button>
        <nav id="navigation" className="navigation" aria-label="页面导航">
          {navigation.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={activeSection === id ? "location" : undefined} onClick={closeMenu}>
              {label}
            </a>
          ))}
        </nav>
        <GitHubLink className="header-github" />
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="name">
      <div className="shell hero-content">
        <p className="eyebrow hero-label">Portfolio — {profile.year}</p>
        <h1 id="name">{profile.name}</h1>
        <p className="eyebrow hero-meta">
          <span>{profile.englishName}</span><span className="divider" /><span>{profile.role}</span>
        </p>
        <p className="hero-tagline">{profile.tagline}</p>
        <p className="hero-description">{profile.description}</p>
        <div className="actions">
          <a className="button primary" href="#experience">查看经历 <span aria-hidden="true">↓</span></a>
          <GitHubLink />
        </div>
      </div>
      <dl className="shell hero-facts">
        {profile.facts.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{label === "Status" && <span className="live-dot" aria-hidden="true" />}{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function About() {
  const ticker = profile.ticker.join("　✳　 ") + "　✳　";
  const stats = [
    [experience.length, "段实习经历"],
    [projects.length, "个代表项目"],
    [education.filter((item) => item.period.includes("论文")).length, "篇期刊论文"],
  ];

  return (
    <>
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track"><span>{ticker}</span><span>{ticker}</span></div>
      </div>
      <section className="shell about" aria-label="近况">
        <p className="eyebrow"><span className="dot" aria-hidden="true" />Now — {profile.year}</p>
        <div className="reveal">
          <p className="about-intro">{profile.about}</p>
          <ul className="stats">
            {stats.map(([count, label]) => <li key={label}><strong>{String(count).padStart(2, "0")}</strong>{label}</li>)}
          </ul>
        </div>
      </section>
    </>
  );
}

function Section({ id, number, title, children }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <div className="shell">
        <div className="section-heading reveal">
          <span className="eyebrow section-number" aria-hidden="true">/ {number}</span>
          <h2 id={`${id}-title`}>{title}</h2>
        </div>
        {children}
      </div>
    </section>
  );
}

function ExperienceCard({ item }) {
  return (
    <article className="experience reveal">
      <div className="time"><span>{item.period}</span></div>
      <div>
        <div className="experience-heading">
          <h3>{item.title}</h3>{item.organization && <span>{item.organization}</span>}
        </div>
        {item.paragraphs.map((paragraph) => (
          <p key={paragraph} lang={paragraph.startsWith("Super Resolution") ? "en" : undefined}>{paragraph}</p>
        ))}
        {item.highlights.length > 0 && (
          <ul className="highlights">{item.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
        )}
        {item.tags.length > 0 && (
          <ul className="tags">{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        )}
        {item.link && (
          <p><a className="button" href={item.link.url} target="_blank" rel="noopener noreferrer">
            {item.link.label} <span aria-hidden="true">↗</span>
          </a></p>
        )}
      </div>
    </article>
  );
}

function Contact() {
  const [status, setStatus] = useState("");
  const emailRef = useRef(null);
  const timeoutRef = useRef(null);
  const atIndex = profile.email.indexOf("@");

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  async function copyEmail() {
    clearTimeout(timeoutRef.current);
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("邮箱已复制");
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(emailRef.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
      setStatus("邮箱已选中，请手动复制");
    }
    timeoutRef.current = setTimeout(() => setStatus(""), 3500);
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="shell contact-grid">
        <div className="reveal">
          <p className="eyebrow section-number">/ 05 — Contact</p>
          <h2 id="contact-title">实习与项目合作</h2>
          <p className="contact-intro">{profile.contactIntro}</p>
        </div>
        <div className="contact-links reveal">
          <button className="copy-email" type="button" onClick={copyEmail}>
            <span ref={emailRef} className="email-address">
              {profile.email.slice(0, atIndex)}<wbr />{profile.email.slice(atIndex)}
            </span>
            <span className="copy-label">点击复制</span>
          </button>
          <p className="copy-status" role="status">{status}</p>
          <div className="actions">
            <a className="button primary" href={`mailto:${profile.email}`}>直接写邮件 <span aria-hidden="true">↗</span></a>
            <GitHubLink>{profile.githubName}</GitHubLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function usePageEffects(rootRef, progressRef, glowRef) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(null);

  useEffect(() => {
    const root = rootRef.current;
    const glow = glowRef.current;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const sections = navigation.map(({ id }) => root.querySelector(`#${id}`));
    const reveals = [...root.querySelectorAll(".reveal")];
    let scrollFrame = 0;
    let revealObserver;
    document.documentElement.classList.add("has-js");

    function updateScroll() {
      scrollFrame = 0;
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      progressRef.current.style.transform = `scaleX(${progress})`;
      setScrolled(scrollY > 12);
      const active = maxScroll > 0 && scrollY >= maxScroll - 2
        ? sections.at(-1)
        : sections.findLast((section) => section.getBoundingClientRect().top <= 110);
      setActiveSection(active?.id ?? null);
    }

    function scheduleScrollUpdate() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
    }

    function onPointerMove(event) {
      if (event.pointerType !== "mouse" || reducedMotion.matches) return;
      glow.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      glow.classList.add("active");
    }

    function hideGlow() {
      glow.classList.remove("active");
    }

    function onMotionChange() {
      hideGlow();
      if (reducedMotion.matches) {
        reveals.forEach((item) => item.classList.remove("pending"));
        revealObserver?.disconnect();
      }
    }

    if ("IntersectionObserver" in window && !reducedMotion.matches) {
      revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.remove("pending");
          revealObserver.unobserve(entry.target);
        }
      });
      for (const item of reveals) {
        if (item.getBoundingClientRect().top < innerHeight) continue;
        item.classList.add("pending");
        revealObserver.observe(item);
      }
    }

    updateScroll();
    // The initial URL can point directly at a section.
    scheduleScrollUpdate();
    const resizeObserver = new ResizeObserver(scheduleScrollUpdate);
    resizeObserver.observe(root);
    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", scheduleScrollUpdate);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", hideGlow);
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      cancelAnimationFrame(scrollFrame);
      resizeObserver.disconnect();
      revealObserver?.disconnect();
      reveals.forEach((item) => item.classList.remove("pending"));
      window.removeEventListener("scroll", scheduleScrollUpdate);
      window.removeEventListener("resize", scheduleScrollUpdate);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", hideGlow);
      reducedMotion.removeEventListener("change", onMotionChange);
      document.documentElement.classList.remove("has-js");
      hideGlow();
    };
  }, [rootRef, progressRef, glowRef]);

  return { scrolled, activeSection };
}

export default function App() {
  const rootRef = useRef(null);
  const progressRef = useRef(null);
  const glowRef = useRef(null);
  const { scrolled, activeSection } = usePageEffects(rootRef, progressRef, glowRef);

  return (
    <div ref={rootRef}>
      <div ref={glowRef} className="pointer-glow" aria-hidden="true" />
      <div ref={progressRef} className="progress" aria-hidden="true" />
      <Header scrolled={scrolled} activeSection={activeSection} />
      <main>
        <Hero />
        <About />
        <Section id="experience" number="01" title="实习经历">
          {experience.map((item) => <ExperienceCard key={item.period} item={item} />)}
        </Section>
        <Section id="work" number="02" title="代表项目">
          {projects.map((item) => <ExperienceCard key={item.title} item={item} />)}
        </Section>
        <Section id="stack" number="03" title="技能栈">
          {skills.map((skill, index) => (
            <div key={skill.title} className="skill-row reveal">
              <h3><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{skill.title}</h3>
              <ul>{skill.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </Section>
        <Section id="education" number="04" title="教育与成果">
          {education.map((item) => <ExperienceCard key={item.title} item={item} />)}
        </Section>
        <Contact />
      </main>
      <footer className="site-footer">
        <div className="shell">
          <span>© {profile.year} {profile.name}</span>
          <span>Built by hand</span>
          <a href="#top">回到顶部 ↑</a>
        </div>
      </footer>
    </div>
  );
}
