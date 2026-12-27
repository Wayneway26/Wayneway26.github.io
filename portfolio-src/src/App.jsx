import ParticleField from "./ParticleField.jsx";
import LaunchShowcase from "./LaunchShowcase.jsx";
import { Mini } from "./Features.jsx";
import React, { useEffect, useRef, useState } from "react";
import content from "./content.json";
import englishContent from "./content.en.json";

let { profile, experience, projects, education, skills } = content;
let language = "cn";
let navigation = [];
function updateContent(lang) {
  language = lang;
  ({ profile, experience, projects, education, skills } = lang === "en" ? englishContent : content);
  navigation = [
  { id: "work", label: tr("项目", "Projects"), title: tr("代表项目", "Selected projects"), prefix: "project",
    items: projects.map(item => [item.title, item.organization]) },
  { id: "experience", label: tr("经历", "Experience"), title: tr("实习经历", "Experience"), prefix: "job",
    items: experience.map(item => [item.organization.split(" · ")[0], item.title]) },
  { id: "stack", label: tr("技能", "Skills"), title: tr("技术栈", "Skills"), prefix: "skill",
    items: skills.map(item => [item.title, item.items.slice(0,3).join(" · ")]) },
  { id: "education", label: tr("教育与成果", "Education"), title: tr("教育与成果", "Education & achievements"), prefix: "edu",
    items: education.map(item => [item.title, item.organization || item.period]) },
  { id: "contact", label: tr("联系", "Contact") },
  ];
}
function tr(cn, en) { return language === "en" ? en : cn; }
updateContent("cn");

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

function Header({ activeSection, scrolled, lang, setLang }) {
  const [mobile, setMobile] = useState(false);
  const [open, setOpen] = useState(null);
  const header = useRef(null);
  const toggle = useRef(null);
  const pinned = useRef(null);

  function expand(id, pin = false) {
    pinned.current = pin ? id : null;
    setOpen(id);
  }

  function close() {
    expand(null);
    setMobile(false);
  }

  useEffect(() => {
    function outside(event) {
      if (!header.current.contains(event.target)) close();
    }
    const breakpoint = matchMedia("(max-width: 767px)");
    breakpoint.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      breakpoint.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);

  useEffect(() => {
    function escape(event) {
      if (event.key !== "Escape") return;
      if (open) {
        header.current.querySelector('[aria-controls="links-' + open + '"]').focus();
        expand(null);
      } else if (mobile) {
        close();
        toggle.current.focus();
      }
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open, mobile]);

  return (
    <header ref={header} className={`site-header${scrolled || open || mobile ? " scrolled" : ""}`}
      onPointerLeave={e => {
        if (e.pointerType === "mouse" && !mobile && !pinned.current) expand(null);
      }}>
      <div className="shell header-inner">
        <a className="brand" href="#top" aria-label={tr("回到顶部", "Back to top")} onClick={close}>
          <Mini /><span>Wayne</span>
        </a>
        <button ref={toggle} className="menu-toggle" type="button"
          aria-label={mobile ? tr("关闭菜单", "Close menu") : tr("打开菜单", "Open menu")} aria-expanded={mobile}
          aria-controls="navigation" onClick={() => mobile ? close() : (expand(null), setMobile(true))}>
          <span /><span />
        </button>
        <nav id="navigation" className="navigation" aria-label={tr("页面导航", "Main navigation")}>
          {navigation.map(({ id, label, title, items, prefix }) => (
            <div key={id} className="nav-group" onPointerEnter={e => {
              if (e.pointerType === "mouse" && !mobile && open !== id) expand(items ? id : null);
            }} onBlur={e => {
              if (!mobile && open === id && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) expand(null);
            }}>
              <a className="nav-label" href={`#${id}`} aria-current={activeSection === id ? "location" : undefined}
                onClick={close}>{label}</a>
              {items && <>
                <button className="nav-label" aria-expanded={open === id} aria-controls={`links-${id}`}
                  data-current={activeSection === id} onClick={() => expand(pinned.current === id ? null : id, true)}>
                  {label}<span aria-hidden="true" />
                </button>
                <div className="mega" id={`links-${id}`} hidden={open !== id}>
                  <div className="shell mega-inner">
                    <div className="overview">
                      <h2>{title}</h2>
                      <a href={`#${id}`} onClick={close}>{tr("查看概览", "View overview")} <span aria-hidden="true">↘</span></a>
                    </div>
                    <div className="destinations">
                      {items.map(([name, detail], i) => (
                        <a key={name} href={`#${prefix}-${i}`} onClick={close}>
                          <span aria-hidden="true">0{i+1}</span>
                          <div>{name}<small>{detail}</small></div>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </>}
            </div>
          ))}
        </nav>
        <div className="header-actions">
          <div className="language-switch" onBlur={e => {
            if (open === "language" && !e.currentTarget.contains(e.relatedTarget)) expand(null);
          }}>
            <button type="button" aria-controls="links-language" aria-expanded={open === "language"}
              aria-label={tr("选择语言，当前为简体中文", "Select language, currently English")}
              onClick={() => { setMobile(false); expand(open === "language" ? null : "language", true); }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>
              </svg>
              {lang.toUpperCase()}
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4"/>
              </svg>
            </button>
            <div id="links-language" hidden={open !== "language"}>
              {[["cn", "简体中文"], ["en", "English"]].map(([code, label]) => (
                <button key={code} type="button" lang={code === "cn" ? "zh-CN" : "en"}
                  aria-pressed={lang === code} onClick={e => {
                    e.currentTarget.parentElement.previousElementSibling.focus();
                    setLang(code);
                    close();
                  }}>
                  {label}{lang === code && <span aria-hidden="true">✓</span>}
                </button>
              ))}
            </div>
          </div>
          <GitHubLink className="header-github" /></div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="name">
      <div className="shell hero-content">
        <h1 id="name">{profile.name}</h1>
        <p className="hero-role">{profile.role}</p>
        <div className="actions">
          <a className="button primary" href="#experience">{tr("查看经历", "View experience")} <span aria-hidden="true">↓</span></a>
          <GitHubLink />
        </div>
      </div>
    </section>
  );
}

function HeroFacts() {
  return (
    <dl className="shell hero-facts summary-facts">
      {profile.facts.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{label === "Status" && <span className="live-dot" aria-hidden="true" />}{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function About() {
  const stats = [
    [experience.length, tr("段实习经历", "internships")],
    [projects.length, tr("个代表项目", "selected projects")],
    [1, tr("篇期刊论文", "journal publication")],
  ];

  return (
    <section className="shell about" aria-label={tr("近况", "About")}>
      <p className="eyebrow"><span className="dot" aria-hidden="true" />Now — {profile.year}</p>
      <div className="reveal">
        <p className="about-intro">{profile.about}</p>
        <ul className="stats">
          {stats.map(([count, label]) => <li key={label}><strong>{String(count).padStart(2, "0")}</strong>{label}</li>)}
        </ul>
      </div>
    </section>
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

function ExperienceCard({ item, id }) {
  return (
    <article id={id} className="experience reveal">
      <div className="time">
        <span>{item.period}</span>
        {item.sidebar && (
          <div className="sidebar-lead">
            <p className="sidebar-role">
              <span className="dot" aria-hidden="true" />
              {item.sidebar.role}
            </p>
            {item.sidebar.subtitle && (
              <p className="sidebar-subtitle">{item.sidebar.subtitle}</p>
            )}
            <div className="sidebar-stats">
              {item.sidebar.stats.map((stat) => (
                <div key={stat.label}>
                  <strong>{stat.value}</strong>
                  <small>{stat.label}</small>
                </div>
              ))}
            </div>
            <p className="sidebar-summary">{item.sidebar.summary}</p>
          </div>
        )}
      </div>
      <div>
        <div className="experience-heading">
          <h3>{item.title}</h3>{item.organization && <span>{item.organization}</span>}
        </div>
        {item.metrics && item.metrics.length > 0 && (
          <dl className="exp-metrics">
            {item.metrics.map((metric) => (
              <div key={metric.label}>
                <dt>{metric.label}</dt>
                <dd>{metric.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {item.paragraphs.map((paragraph) => (
          <p key={paragraph} lang={paragraph.startsWith("Super Resolution") ? "en" : undefined}>{paragraph}</p>
        ))}
        {item.highlights.length > 0 && (
          <ul className="highlights">{item.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
        )}
        {item.flow && item.flow.length > 0 && (
          <ol className="exp-flow" aria-label={tr("技术链路", "Technical workflow")}>
            {item.flow.map((node, index) => (
              <li key={node}>
                <span>{node}</span>
                {index < item.flow.length - 1 && <i aria-hidden="true">→</i>}
              </li>
            ))}
          </ol>
        )}
        {item.tags.length > 0 && (
          <ul className="tags">{item.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        )}
        {item.showcase && <LaunchShowcase data={item.showcase} />}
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
      setStatus(tr("邮箱已复制", "Email copied"));
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(emailRef.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
      setStatus(tr("邮箱已选中，请手动复制", "Email selected. Please copy it manually."));
    }
    timeoutRef.current = setTimeout(() => setStatus(""), 3500);
  }

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="shell contact-grid">
        <div className="reveal">
          <p className="eyebrow section-number">/ 05 — Contact</p>
          <h2 id="contact-title">{tr("实习与项目合作", "Internships & collaborations")}</h2>
          <p className="contact-intro">{profile.contactIntro}</p>
        </div>
        <div className="contact-links reveal">
          <button className="copy-email" type="button" onClick={copyEmail}>
            <span ref={emailRef} className="email-address">
              {profile.email.slice(0, atIndex)}<wbr />{profile.email.slice(atIndex)}
            </span>
            <span className="copy-label">{tr("点击复制", "Click to copy")}</span>
          </button>
          <p className="copy-status" role="status">{status}</p>
          <div className="actions">
            <a className="button primary" href={`mailto:${profile.email}`}>{tr("直接写邮件", "Send an email")} <span aria-hidden="true">↗</span></a>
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
      root.classList.toggle("reading", scrollY > innerHeight * .48);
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

    function onMotionChange() {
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
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      cancelAnimationFrame(scrollFrame);
      resizeObserver.disconnect();
      revealObserver?.disconnect();
      reveals.forEach((item) => item.classList.remove("pending"));
      window.removeEventListener("scroll", scheduleScrollUpdate);
      window.removeEventListener("resize", scheduleScrollUpdate);
      reducedMotion.removeEventListener("change", onMotionChange);
      document.documentElement.classList.remove("has-js");
    };
  }, [rootRef, progressRef]);

  return { scrolled, activeSection };
}

export default function App() {
  const [lang, setLang] = useState("cn");
  updateContent(lang);
  useEffect(() => {
    try { const saved = localStorage.getItem("portfolio-language"); if (saved === "en") setLang(saved); } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    try { localStorage.setItem("portfolio-language", lang); } catch {}
  }, [lang]);
  const rootRef = useRef(null);
  const progressRef = useRef(null);
  const { scrolled, activeSection } = usePageEffects(rootRef, progressRef);

  return (
    <div ref={rootRef}>
      <ParticleField />
      <div ref={progressRef} className="progress" aria-hidden="true" />
      <Header scrolled={scrolled} activeSection={activeSection} lang={lang} setLang={setLang} />
      <main>
        <Hero />
        <Section id="work" number="01" title={tr("代表项目", "Selected projects")}>
          {projects.map((item,i) => <ExperienceCard id={"project-"+i} key={item.title} item={item} />)}
        </Section>
        <Section id="experience" number="02" title={tr("实习经历", "Experience")}>
          {experience.map((item,i) => <ExperienceCard id={"job-"+i} key={item.period} item={item} />)}
        </Section>
        <Section id="stack" number="03" title={tr("技能栈", "Skills")}>
          {skills.map((skill, index) => (
            <div id={"skill-"+index} key={skill.title} className="skill-row reveal">
              <h3><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{skill.title}</h3>
              <ul>{skill.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </Section>
        <Section id="education" number="04" title={tr("教育与成果", "Education & achievements")}>
          {education.map((item,i) => <ExperienceCard id={"edu-"+i} key={item.title} item={item} />)}
        </Section>
        <Contact />
        <div className="summary-tail">
          <HeroFacts />
          <About />
        </div>
      </main>
      <footer className="site-footer">
        <div className="shell">
          <span>© {profile.year} {profile.name}</span>
          <span>Built by hand</span>
          <a href="#top">{tr("回到顶部", "Back to top")} ↑</a>
        </div>
      </footer>
    </div>
  );
}
