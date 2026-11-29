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
          <strong>W</strong><span>{profile.englishName}</span>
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
    <section id="top" className="hero shell" aria-labelledby="name">
      <h1 id="name">{profile.name}</h1>
      <p className="hero-role">{profile.role}</p>
      <p className="hero-meta">上海工程技术大学硕士 · 2027 届 · 可提前实习</p>
      <div className="actions">
        <a className="button primary" href="#work">查看项目</a>
        <a className="button" href="#contact">联系我</a>
      </div>
    </section>
  );
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <div className="shell">
        <div className="section-heading">
          <h2 id={`${id}-title`}>{title}</h2>
        </div>
        <div className="section-content">{children}</div>
      </div>
    </section>
  );
}

function ExperienceCard({ item }) {
  return (
    <article className="experience">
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
        <div>
          <h2 id="contact-title">实习与项目合作</h2>
          <p className="contact-intro">{profile.contactIntro}</p>
        </div>
        <div className="contact-links">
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

function usePageEffects(rootRef, progressRef) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState(null);

  useEffect(() => {
    const root = rootRef.current;
    const sections = navigation.map(({ id }) => root.querySelector(`#${id}`));
    let scrollFrame = 0;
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

    updateScroll();
    // The initial URL can point directly at a section.
    scheduleScrollUpdate();
    const resizeObserver = new ResizeObserver(scheduleScrollUpdate);
    resizeObserver.observe(root);
    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", scheduleScrollUpdate);

    return () => {
      cancelAnimationFrame(scrollFrame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", scheduleScrollUpdate);
      window.removeEventListener("resize", scheduleScrollUpdate);
      document.documentElement.classList.remove("has-js");
    };
  }, [rootRef, progressRef]);

  return { scrolled, activeSection };
}

export default function App() {
  const rootRef = useRef(null);
  const progressRef = useRef(null);
  const { scrolled, activeSection } = usePageEffects(rootRef, progressRef);

  return (
    <div ref={rootRef}>
      <div ref={progressRef} className="progress" aria-hidden="true" />
      <Header scrolled={scrolled} activeSection={activeSection} />
      <main>
        <Hero />
        <Section id="experience" title="实习经历">
          {experience.map((item) => <ExperienceCard key={item.period} item={item} />)}
        </Section>
        <Section id="work" title="代表项目">
          {projects.map((item) => <ExperienceCard key={item.title} item={item} />)}
        </Section>
        <Section id="stack" title="技能栈">
          {skills.map((skill) => (
            <div key={skill.title} className="skill-row">
              <h3>{skill.title}</h3>
              <ul>{skill.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </Section>
        <Section id="education" title="教育与成果">
          {education.map((item) => <ExperienceCard key={item.title} item={item} />)}
        </Section>
        <Contact />
      </main>
      <footer className="site-footer">
        <div className="shell">
          <span>© {profile.year} {profile.name}</span>
          <GitHubLink />
          <a href="#top">回到顶部 ↑</a>
        </div>
      </footer>
    </div>
  );
}
