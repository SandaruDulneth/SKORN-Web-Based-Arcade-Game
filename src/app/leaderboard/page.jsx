const leaderboardRows = [
  { rank: 1, player: "NovaByte", score: 18520, wins: 52 },
  { rank: 2, player: "PixelRogue", score: 17280, wins: 48 },
  { rank: 3, player: "HeatKnight", score: 16340, wins: 44 },
  { rank: 4, player: "VortexRune", score: 15120, wins: 40 },
  { rank: 5, player: "SkyCoder", score: 14600, wins: 38 },
];

export default function LeaderboardPage() {
  return (
    <div className="stack">
      <section className="pixel-panel">
        <p className="eyebrow">SEASON STANDINGS</p>
        <h1>Leaderboard</h1>
        <p>Static UI for now. Replace with HeatGame API rankings later.</p>
      </section>

      <section className="pixel-panel">
        <div className="chip-row">
          <span className="chip active">Global</span>
          <span className="chip">Weekly</span>
          <span className="chip">Friends</span>
        </div>
        <div className="table-wrap">
          <table className="pixel-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Score</th>
                <th>Wins</th>
              </tr>
            </thead>
            <tbody>
              {leaderboardRows.map((row) => (
                <tr key={row.player}>
                  <td>#{row.rank}</td>
                  <td>{row.player}</td>
                  <td>{row.score.toLocaleString()}</td>
                  <td>{row.wins}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
