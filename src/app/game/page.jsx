const modes = [
  {
    name: "Arcade Sprint",
    detail: "Fast rounds with combo scoring.",
    status: "Ready",
  },
  {
    name: "Boss Rush",
    detail: "Longer encounters with staged difficulty.",
    status: "Coming Soon",
  },
  {
    name: "Practice Arena",
    detail: "No pressure mode for testing mechanics.",
    status: "Ready",
  },
];

export default function GamePage() {
  return (
    <div className="stack">
      <section className="pixel-panel hero-panel">
        <p className="eyebrow">MATCH LOBBY</p>
        <h1>Game Interface</h1>
        <p>
          This is the frontend scaffold for game launch flow. Add HeatGame API
          matchmaking, score submit, and session state next.
        </p>
      </section>

      {/* <section className="card-grid">
        {modes.map((mode) => (
          <article key={mode.name} className="pixel-card">
            <h2>{mode.name}</h2>
            <p>{mode.detail}</p>
            <span className={`chip ${mode.status === "Ready" ? "active" : ""}`}>
              {mode.status}
            </span>
          </article>
        ))}
      </section> */}

      <section className="pixel-panel actions">
        <button className="pixel-btn" type="button">
          START MATCH
        </button>
        {/* <button className="pixel-btn ghost" type="button">
          CUSTOMIZE LOADOUT
        </button> */}
      </section>
    </div>
  );
}
