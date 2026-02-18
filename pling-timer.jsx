import { useState, useEffect, useRef, useCallback } from "react";

const PRESETS = [
  {
    name: "Starter Sprint",
    tag: "BEGINNER",
    desc: "Short bursts, generous recovery",
    intervals: 6,
    runTime: 30,
    restTime: 60,
    warmup: 120,
    cooldown: 120,
    color: "#34d399",
  },
  {
    name: "Tempo Builder",
    tag: "INTERMEDIATE",
    desc: "Build speed endurance",
    intervals: 8,
    runTime: 60,
    restTime: 45,
    warmup: 180,
    cooldown: 180,
    color: "#f59e0b",
  },
  {
    name: "Tabata Blitz",
    tag: "ADVANCED",
    desc: "Max effort, minimal rest",
    intervals: 12,
    runTime: 40,
    restTime: 20,
    warmup: 300,
    cooldown: 300,
    color: "#ef4444",
  },
];

const MET_BY_PACE = {
  "10:00": 6.0,
  "8:00": 8.3,
  "7:00": 9.8,
  "6:00": 11.0,
  "5:00": 12.8,
  "4:30": 14.5,
};

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function estimateCalories({ pace, gender, weight, age, totalRunSec, totalRestSec }) {
  const met = MET_BY_PACE[pace] || 8.3;
  const restMet = 2.5;
  const kg = weight;
  const runHours = totalRunSec / 3600;
  const restHours = totalRestSec / 3600;
  let cal = met * kg * runHours + restMet * kg * restHours;
  if (gender === "female") cal *= 0.9;
  if (age > 50) cal *= 0.95;
  else if (age < 25) cal *= 1.03;
  return Math.round(cal);
}

function PlingLogo({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff6b35" />
          <stop offset="50%" stopColor="#ff3366" />
          <stop offset="100%" stopColor="#ff1a75" />
        </linearGradient>
        <linearGradient id="boltGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ffe0d0" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="28" fill="url(#logoGrad)" />
      <path d="M68 22L42 62H58L50 98L82 54H64L68 22Z" fill="url(#boltGrad)" stroke="rgba(0,0,0,0.05)" strokeWidth="1"/>
      <circle cx="38" cy="32" r="4" fill="white" opacity="0.3"/>
      <circle cx="88" cy="82" r="3" fill="white" opacity="0.25"/>
      <circle cx="28" cy="72" r="2.5" fill="white" opacity="0.2"/>
    </svg>
  );
}

function CircularProgress({ progress, timeLeft, phase, size = 260 }) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const colors = {
    warmup: "#f59e0b",
    run: "#ff3366",
    rest: "#34d399",
    cooldown: "#60a5fa",
  };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(255,255,255,0.1)" strokeWidth={strokeWidth} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors[phase] || colors.run}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.5s ease, stroke 0.5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span style={{
          fontSize: size > 200 ? "4.5rem" : "3rem",
          fontWeight: 800,
          fontFamily: "'SF Mono', 'Fira Code', 'Courier New', monospace",
          letterSpacing: "-0.03em",
          color: "white",
          lineHeight: 1,
        }}>
          {formatTime(timeLeft)}
        </span>
      </div>
    </div>
  );
}

const styles = {
  app: {
    fontFamily: "'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    WebkitFontSmoothing: "antialiased",
    minHeight: "100vh",
    background: "#0a0a0f",
    color: "#f5f5f5",
    overflowX: "hidden",
    WebkitTapHighlightColor: "transparent",
    userSelect: "none",
  },
  setupContainer: {
    maxWidth: 420,
    margin: "0 auto",
    padding: "0 20px 40px",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    paddingTop: 24,
    paddingBottom: 8,
  },
  brandName: {
    fontSize: "2rem",
    fontWeight: 800,
    background: "linear-gradient(135deg, #ff6b35, #ff3366)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: "-0.02em",
  },
  brandTagline: {
    fontSize: "0.8rem",
    color: "#666",
    letterSpacing: "0.15em",
    textTransform: "uppercase",
    marginTop: -2,
  },
  sectionLabel: {
    fontSize: "0.65rem",
    fontWeight: 700,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: "#555",
    marginBottom: 10,
    marginTop: 28,
  },
  card: {
    background: "#141419",
    borderRadius: 16,
    border: "1px solid #1e1e28",
    padding: 16,
  },
  presetCard: (isLast) => ({
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: "14px 0",
    borderBottom: isLast ? "none" : "1px solid #1e1e28",
    cursor: "pointer",
    WebkitTapHighlightColor: "transparent",
  }),
  presetDot: (color) => ({
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: color,
    flexShrink: 0,
    boxShadow: `0 0 12px ${color}44`,
  }),
  presetTag: (color) => ({
    fontSize: "0.55rem",
    fontWeight: 700,
    letterSpacing: "0.15em",
    color: color,
    opacity: 0.8,
  }),
  presetName: {
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#e5e5e5",
  },
  presetDesc: {
    fontSize: "0.75rem",
    color: "#666",
    marginTop: 1,
  },
  presetTime: {
    fontSize: "0.75rem",
    color: "#444",
    fontFamily: "monospace",
    marginLeft: "auto",
    flexShrink: 0,
  },
  sliderRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: "10px 0",
  },
  sliderLabel: {
    fontSize: "0.8rem",
    color: "#888",
    width: 80,
    flexShrink: 0,
  },
  sliderInput: {
    flex: 1,
    height: 4,
    appearance: "none",
    WebkitAppearance: "none",
    background: "#2a2a35",
    borderRadius: 2,
    outline: "none",
    accentColor: "#ff3366",
  },
  sliderValue: {
    fontSize: "0.8rem",
    fontFamily: "'SF Mono', monospace",
    color: "#ff6b55",
    width: 44,
    textAlign: "right",
    flexShrink: 0,
  },
  calorieRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 0",
  },
  select: {
    background: "#1e1e28",
    color: "#e5e5e5",
    border: "1px solid #2a2a35",
    borderRadius: 10,
    padding: "6px 12px",
    fontSize: "0.8rem",
    outline: "none",
    WebkitAppearance: "none",
  },
  genderBtn: (active) => ({
    padding: "6px 16px",
    borderRadius: 10,
    border: active ? "1px solid #ff336666" : "1px solid #2a2a35",
    background: active ? "#ff336622" : "#1e1e28",
    color: active ? "#ff6b55" : "#888",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s",
  }),
  totalBar: {
    textAlign: "center",
    padding: "16px 0",
    fontSize: "0.85rem",
    color: "#666",
  },
  startBtn: {
    width: "100%",
    padding: "18px 0",
    borderRadius: 16,
    border: "none",
    background: "linear-gradient(135deg, #ff6b35, #ff3366)",
    color: "white",
    fontSize: "1.1rem",
    fontWeight: 700,
    letterSpacing: "0.05em",
    cursor: "pointer",
    boxShadow: "0 8px 30px #ff336644",
    transition: "transform 0.15s, box-shadow 0.15s",
  },
  // Timer view
  timerView: (bgColor) => ({
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 20px env(safe-area-inset-bottom, 20px)",
    background: `radial-gradient(circle at 50% 30%, ${bgColor}22 0%, #0a0a0f 70%)`,
    transition: "background 0.7s ease",
  }),
  phaseLabel: (color) => ({
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: "0.3em",
    textTransform: "uppercase",
    color: color,
    padding: "6px 16px",
    borderRadius: 20,
    background: `${color}18`,
    border: `1px solid ${color}33`,
  }),
  controlBtn: (primary) => ({
    padding: "16px 36px",
    borderRadius: 50,
    border: primary ? "none" : "1px solid #333",
    background: primary ? "linear-gradient(135deg, #ff6b35, #ff3366)" : "rgba(255,255,255,0.05)",
    color: "white",
    fontSize: "1rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "transform 0.1s",
  }),
  finishStat: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 0",
  },
};

export default function PlingApp() {
  const [view, setView] = useState("setup");
  const [tab, setTab] = useState("timer");

  const [intervals, setIntervals] = useState(8);
  const [runTime, setRunTime] = useState(60);
  const [restTime, setRestTime] = useState(45);
  const [warmup, setWarmup] = useState(180);
  const [cooldown, setCooldown] = useState(180);

  const [pace, setPace] = useState("8:00");
  const [gender, setGender] = useState("male");
  const [weight, setWeight] = useState(75);
  const [age, setAge] = useState(30);

  const [currentInterval, setCurrentInterval] = useState(0);
  const [phase, setPhase] = useState("warmup");
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [elapsedTotal, setElapsedTotal] = useState(0);

  const audioCtx = useRef(null);

  const playBeep = useCallback((freq = 800, duration = 180, count = 1) => {
    try {
      if (!audioCtx.current) audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audioCtx.current;
      for (let i = 0; i < count; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = freq;
        gain.gain.value = 0.25;
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.28 + duration / 1000);
        osc.start(ctx.currentTime + i * 0.28);
        osc.stop(ctx.currentTime + i * 0.28 + duration / 1000);
      }
    } catch (e) {}
  }, []);

  const totalWorkoutSec = warmup + intervals * (runTime + restTime) - restTime + cooldown;
  const totalRunSec = intervals * runTime;
  const totalRestSec = intervals * restTime - restTime;
  const calories = estimateCalories({ pace, gender, weight, age, totalRunSec, totalRestSec });

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 0;
        if (prev === 4) playBeep(600, 120, 3);
        return prev - 1;
      });
      setElapsedTotal((p) => p + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, playBeep]);

  useEffect(() => {
    if (timeLeft === 0 && isRunning && !finished) advancePhase();
  }, [timeLeft, isRunning, finished]);

  function advancePhase() {
    if (phase === "warmup") {
      setPhase("run"); setCurrentInterval(1); setTimeLeft(runTime); playBeep(880, 250, 2);
    } else if (phase === "run") {
      if (currentInterval >= intervals) {
        setPhase("cooldown"); setTimeLeft(cooldown); playBeep(440, 400, 1);
      } else {
        setPhase("rest"); setTimeLeft(restTime); playBeep(350, 200, 1);
      }
    } else if (phase === "rest") {
      setPhase("run"); setCurrentInterval((p) => p + 1); setTimeLeft(runTime); playBeep(880, 250, 2);
    } else if (phase === "cooldown") {
      setIsRunning(false); setFinished(true); playBeep(660, 200, 4);
    }
  }

  function startWorkout() {
    setView("timer"); setPhase("warmup"); setCurrentInterval(0);
    setTimeLeft(warmup); setElapsedTotal(0); setFinished(false);
    setIsRunning(true); playBeep(550, 120, 1);
  }

  function resetWorkout() {
    setIsRunning(false); setFinished(false); setView("setup"); setElapsedTotal(0);
  }

  function loadPreset(p) {
    setIntervals(p.intervals); setRunTime(p.runTime); setRestTime(p.restTime);
    setWarmup(p.warmup); setCooldown(p.cooldown);
  }

  const phaseConfig = {
    warmup: { color: "#f59e0b", label: "WARM UP", icon: "🚶" },
    run: { color: "#ff3366", label: "RUN", icon: "🏃" },
    rest: { color: "#34d399", label: "REST", icon: "😮‍💨" },
    cooldown: { color: "#60a5fa", label: "COOL DOWN", icon: "🧘" },
  };

  const phaseDuration = phase === "warmup" ? warmup : phase === "run" ? runTime : phase === "rest" ? restTime : cooldown;
  const progress = phaseDuration > 0 ? ((phaseDuration - timeLeft) / phaseDuration) * 100 : 0;
  const overallProgress = totalWorkoutSec > 0 ? (elapsedTotal / totalWorkoutSec) * 100 : 0;

  // ═══════════════ TIMER VIEW ═══════════════
  if (view === "timer") {
    const pc = phaseConfig[phase] || phaseConfig.run;

    if (finished) {
      return (
        <div style={{ ...styles.app, ...styles.timerView("#a855f7") }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
            <div style={{ fontSize: "4rem", lineHeight: 1 }}>🎉</div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.8rem", fontWeight: 800 }}>Workout Complete</div>
              <div style={{ fontSize: "0.85rem", color: "#888", marginTop: 4 }}>Great work! Here's your summary.</div>
            </div>
            <div style={{ ...styles.card, width: "100%", maxWidth: 300 }}>
              {[
                ["Duration", formatTime(elapsedTotal)],
                ["Intervals", intervals],
                ["Est. Calories", `${calories} kcal`],
              ].map(([label, val], i) => (
                <div key={i} style={{ ...styles.finishStat, borderBottom: i < 2 ? "1px solid #1e1e28" : "none" }}>
                  <span style={{ color: "#888", fontSize: "0.85rem" }}>{label}</span>
                  <span style={{ fontWeight: 700, fontSize: "0.95rem", color: i === 2 ? "#ff6b55" : "#e5e5e5" }}>{val}</span>
                </div>
              ))}
            </div>
            <button onClick={resetWorkout} style={{ ...styles.controlBtn(true), marginTop: 8 }}>
              Done
            </button>
          </div>
        </div>
      );
    }

    return (
      <div style={{ ...styles.app, ...styles.timerView(pc.color) }}>
        {/* Top bar */}
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <PlingLogo size={28} />
              <span style={{ fontSize: "0.75rem", color: "#555", fontFamily: "monospace" }}>
                {formatTime(elapsedTotal)}
              </span>
            </div>
            <span style={{ fontSize: "0.75rem", color: "#555" }}>
              {phase === "warmup" ? "–" : `${currentInterval} / ${intervals}`}
            </span>
          </div>
          {/* Overall progress */}
          <div style={{ width: "100%", height: 3, background: "#1e1e28", borderRadius: 2 }}>
            <div style={{
              width: `${Math.min(overallProgress, 100)}%`,
              height: "100%",
              background: `linear-gradient(90deg, #ff6b35, #ff3366)`,
              borderRadius: 2,
              transition: "width 1s linear",
            }} />
          </div>
        </div>

        {/* Center */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, flex: 1, justifyContent: "center" }}>
          <div style={styles.phaseLabel(pc.color)}>
            {pc.icon} {pc.label}
          </div>
          <CircularProgress progress={progress} timeLeft={timeLeft} phase={phase} size={260} />
          <div style={{ fontSize: "0.85rem", color: "#555", height: 20 }}>
            {phase === "run" && (currentInterval >= intervals ? "Next → Cool down" : "Next → Rest")}
            {phase === "rest" && `Next → Run ${currentInterval + 1}/${intervals}`}
            {phase === "warmup" && "Next → Run 1"}
            {phase === "cooldown" && "Almost done!"}
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: "flex", gap: 12, paddingBottom: 16 }}>
          <button
            onClick={resetWorkout}
            style={styles.controlBtn(false)}
          >
            ✕ Stop
          </button>
          <button
            onClick={() => setIsRunning(!isRunning)}
            style={styles.controlBtn(true)}
          >
            {isRunning ? "⏸ Pause" : "▶ Resume"}
          </button>
        </div>
      </div>
    );
  }

  // ═══════════════ SETUP VIEW ═══════════════
  return (
    <div style={styles.app}>
      <div style={styles.setupContainer}>
        {/* Header */}
        <div style={styles.header}>
          <PlingLogo size={48} />
          <div>
            <div style={styles.brandName}>Pling</div>
            <div style={styles.brandTagline}>Interval Training</div>
          </div>
        </div>

        {/* Tab switcher */}
        <div style={{ display: "flex", gap: 0, marginTop: 20, background: "#141419", borderRadius: 12, padding: 3, border: "1px solid #1e1e28" }}>
          {[
            { id: "timer", label: "Timer" },
            { id: "calories", label: "Calories" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                padding: "10px 0",
                borderRadius: 10,
                border: "none",
                background: tab === t.id ? "#ff336633" : "transparent",
                color: tab === t.id ? "#ff6b55" : "#555",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "timer" && (
          <>
            {/* Presets */}
            <div style={styles.sectionLabel}>Suggested Workouts</div>
            <div style={styles.card}>
              {PRESETS.map((p, i) => (
                <div
                  key={i}
                  onClick={() => loadPreset(p)}
                  style={styles.presetCard(i === PRESETS.length - 1)}
                >
                  <div style={styles.presetDot(p.color)} />
                  <div style={{ flex: 1 }}>
                    <div style={styles.presetTag(p.color)}>{p.tag}</div>
                    <div style={styles.presetName}>{p.name}</div>
                    <div style={styles.presetDesc}>{p.desc}</div>
                  </div>
                  <div style={styles.presetTime}>
                    {formatTime(p.warmup + p.intervals * (p.runTime + p.restTime) - p.restTime + p.cooldown)}
                  </div>
                </div>
              ))}
            </div>

            {/* Sliders */}
            <div style={styles.sectionLabel}>Customize</div>
            <div style={styles.card}>
              {[
                { label: "Intervals", value: intervals, set: setIntervals, min: 1, max: 30, step: 1, fmt: (v) => v },
                { label: "Run time", value: runTime, set: setRunTime, min: 10, max: 600, step: 5, fmt: formatTime },
                { label: "Rest time", value: restTime, set: setRestTime, min: 5, max: 300, step: 5, fmt: formatTime },
                { label: "Warm-up", value: warmup, set: setWarmup, min: 0, max: 600, step: 30, fmt: formatTime },
                { label: "Cool-down", value: cooldown, set: setCooldown, min: 0, max: 600, step: 30, fmt: formatTime },
              ].map(({ label, value, set, min, max, step, fmt }) => (
                <div key={label} style={styles.sliderRow}>
                  <span style={styles.sliderLabel}>{label}</span>
                  <input
                    type="range" min={min} max={max} step={step} value={value}
                    onChange={(e) => set(Number(e.target.value))}
                    style={styles.sliderInput}
                  />
                  <span style={styles.sliderValue}>{fmt(value)}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "calories" && (
          <>
            <div style={styles.sectionLabel}>Your Details</div>
            <div style={styles.card}>
              <div style={styles.calorieRow}>
                <span style={{ fontSize: "0.8rem", color: "#888" }}>Pace (min/km)</span>
                <select value={pace} onChange={(e) => setPace(e.target.value)} style={styles.select}>
                  {Object.keys(MET_BY_PACE).map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div style={{ ...styles.calorieRow, borderTop: "1px solid #1e1e28", paddingTop: 14 }}>
                <span style={{ fontSize: "0.8rem", color: "#888" }}>Gender</span>
                <div style={{ display: "flex", gap: 6 }}>
                  {["male", "female"].map((g) => (
                    <button key={g} onClick={() => setGender(g)} style={styles.genderBtn(gender === g)}>
                      {g === "male" ? "♂ Male" : "♀ Female"}
                    </button>
                  ))}
                </div>
              </div>
              {[
                { label: "Weight (kg)", value: weight, set: setWeight, min: 40, max: 150 },
                { label: "Age", value: age, set: setAge, min: 15, max: 80 },
              ].map(({ label, value, set, min, max }) => (
                <div key={label} style={{ ...styles.sliderRow, borderTop: "1px solid #1e1e28", paddingTop: 14 }}>
                  <span style={styles.sliderLabel}>{label}</span>
                  <input type="range" min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value))} style={styles.sliderInput} />
                  <span style={styles.sliderValue}>{value}</span>
                </div>
              ))}
            </div>
            <div style={{ textAlign: "center", marginTop: 24 }}>
              <div style={{ fontSize: "0.75rem", color: "#555", letterSpacing: "0.15em", textTransform: "uppercase" }}>Estimated Burn</div>
              <div style={{ fontSize: "3rem", fontWeight: 800, background: "linear-gradient(135deg, #ff6b35, #ff3366)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1.2 }}>
                {calories}
              </div>
              <div style={{ fontSize: "0.9rem", color: "#888" }}>kcal</div>
            </div>
          </>
        )}

        {/* Total + Start */}
        <div style={styles.totalBar}>
          Total workout: <span style={{ color: "#ff6b55", fontWeight: 700 }}>{formatTime(totalWorkoutSec)}</span>
          {" · "}<span style={{ color: "#ff6b55" }}>{calories} kcal</span>
        </div>
        <button onClick={startWorkout} style={styles.startBtn}>
          Start Workout
        </button>
      </div>
    </div>
  );
}
