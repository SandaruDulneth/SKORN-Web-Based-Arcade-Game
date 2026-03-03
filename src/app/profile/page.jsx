const recentMatches = [
  { id: "M-201", mode: "Arena", score: 980, result: "Win" },
  { id: "M-200", mode: "Duel", score: 760, result: "Win" },
  { id: "M-199", mode: "Arena", score: 520, result: "Loss" },
];

export default function ProfilePage() {
  return (
    <div className="stack">
      <section className="pixel-panel profile-head">
        <div className="avatar">PX</div>
        <div>
          <p className="eyebrow">PLAYER PROFILE</p>
          <h1>Pixel Hero</h1>
          <p>Level 18 Explorer • Ready for HeatGame API sync.</p>
        </div>
      </section>

      <section className="stat-grid">
        <article className="pixel-card stat-card">
          <h2>Total Score</h2>
          <p className="stat-number">24,860</p>
        </article>
        <article className="pixel-card stat-card">
          <h2>Win Rate</h2>
          <p className="stat-number">68%</p>
        </article>
        <article className="pixel-card stat-card">
          <h2>Matches</h2>
          <p className="stat-number">143</p>
        </article>
      </section>

      <section className="pixel-panel">
        <h2>Recent Scores</h2>
        <ul className="score-list">
          {recentMatches.map((match) => (
            <li key={match.id}>
              <span>{match.id}</span>
              <span>{match.mode}</span>
              <span>{match.score}</span>
              <span>{match.result}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
