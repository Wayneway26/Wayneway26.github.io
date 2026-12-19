import React, { useEffect, useRef, useState } from "react";

const clamp = (v) => Math.min(1, Math.max(0, v));

export default function LaunchShowcase({ data }) {
  const wrapRef = useRef(null);
  const frameRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [count, setCount] = useState(0);
  const countedRef = useRef(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const card = frameRef.current;
    if (!wrap || !card) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    function apply(p) {
      const eased = 1 - (1 - p) ** 2.6;
      if (p >= 0.995) {
        // Clear transform at full size so Chromium renders crisp native-resolution text.
        card.style.transform = "none";
        card.style.borderRadius = "18px";
        card.style.opacity = "1";
      } else {
        const scale = 0.9 + 0.1 * eased;
        const translateY = (1 - eased) * 20;
        const radius = 28 - 10 * eased;
        card.style.transform = `translateY(${translateY.toFixed(2)}px) scale(${scale.toFixed(4)})`;
        card.style.borderRadius = `${radius.toFixed(1)}px`;
        card.style.opacity = (0.8 + 0.2 * eased).toFixed(3);
      }
      setProgress(eased);
    }

    function runCountUp() {
      if (countedRef.current) return;
      countedRef.current = true;
      if (reduced.matches) {
        setCount(data.metricValue);
        return;
      }
      const start = performance.now();
      const duration = 900;
      function tick(now) {
        const t = clamp((now - start) / duration);
        const eased = 1 - (1 - t) ** 3;
        setCount(Math.round(eased * data.metricValue));
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    function update() {
      raf = 0;
      if (reduced.matches) {
        apply(1);
        runCountUp();
        return;
      }
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Finish scaling quickly (over ~34% of viewport height) so it settles crisp early.
      const p = clamp((vh - rect.top) / (vh * 0.34));
      apply(p);
      if (p > 0.35) runCountUp();
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, [data.metricValue]);

  const stageCount = data.stages.length;

  return (
    <div ref={wrapRef} className="launch-showcase-wrap">
      <div ref={frameRef} className="launch-showcase">
        <div className="launch-bar">
          <div className="launch-dots" aria-hidden="true">
            <span /><span /><span />
          </div>
          <span className="launch-eyebrow">{data.eyebrow}</span>
          <span className="launch-status">
            <span className="live-dot" aria-hidden="true" />
            {data.status}
          </span>
        </div>

        <div className="launch-body">
          <div className="launch-pipeline">
            <p className="launch-title">{data.title}</p>
            <ol className="launch-stages">
              {data.stages.map((stage, i) => {
                const threshold = (i + 0.5) / stageCount * 0.85;
                const active = progress >= threshold;
                return (
                  <li key={stage.step} className={active ? "is-active" : ""}>
                    <span className="stage-step">{stage.step}</span>
                    <div>
                      <strong>{stage.label}</strong>
                      <small>{stage.detail}</small>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="launch-metric">
            <span className="metric-label">{data.metricLabel}</span>
            <strong className="metric-value">
              {count}<span>{data.metricSuffix}</span>
            </strong>
            <div className="metric-track" aria-hidden="true">
              <div
                className="metric-fill"
                style={{ transform: `scaleX(${clamp(progress * 1.15)})` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
