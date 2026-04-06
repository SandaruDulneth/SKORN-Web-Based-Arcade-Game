import { cookies } from "next/headers";
import { getUserFromCookies } from "@/lib/auth/serverAuth";
import { listLeaderboard } from "@/lib/auth/users";

export default async function LeaderboardPage() {
  const cookieStore = await cookies();
  const currentUser = await getUserFromCookies(cookieStore);

  const rows = await listLeaderboard(25);
  const podiumRows = rows.slice(0, 3);
  const podiumToneClasses = ["podium-gold", "podium-silver", "podium-bronze"];
  const podiumLabels = ["1st Place", "2nd Place", "3rd Place"];

  return (
    <div className="stack">
      <section className="pixel-panel">
        <p className="eyebrow">SEASON STANDINGS</p>
        <h1>Leaderboard</h1>
        <p>
          {currentUser
            ? "Track top players and your best score."
            : "Public leaderboard. Sign in to post scores under your profile."}
        </p>
      </section>

      <section className="pixel-panel">
        {podiumRows.length > 0 && (
          <div className="leaderboard-podium" aria-label="Top 3 players">
            {podiumRows.map((row, index) => (
              <article
                className={`podium-card ${podiumToneClasses[index]}`}
                key={row.id}
              >
                <span className="podium-rank">#{index + 1}</span>
                <p className="podium-label">{podiumLabels[index]}</p>
                <h2 className="podium-player">{row.name}</h2>
                <p className="podium-score">
                  {row.stats.bestScore.toLocaleString()} pts
                </p>
                <div className="podium-meta">
                  <span>{row.stats.gamesPlayed} games</span>
                  <span>{row.stats.totalScore.toLocaleString()} total</span>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="table-wrap">
          <table className="pixel-table leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Best Score</th>
                <th>Games</th>
                <th>Total Score</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5}>No scores yet. Play a game first.</td>
                </tr>
              ) : (
                rows.map((row, index) => (
                  <tr
                    className={index < 3 ? `leader-row-${index + 1}` : undefined}
                    key={row.id}
                  >
                    <td>#{index + 1}</td>
                    <td>{row.name}</td>
                    <td>{row.stats.bestScore.toLocaleString()}</td>
                    <td>{row.stats.gamesPlayed}</td>
                    <td>{row.stats.totalScore.toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
