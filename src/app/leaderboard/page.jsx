import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getUserFromCookies } from "@/lib/auth/serverAuth";
import { listLeaderboard } from "@/lib/auth/users";

export default async function LeaderboardPage() {
  const cookieStore = await cookies();
  const currentUser = await getUserFromCookies(cookieStore);

  if (!currentUser) {
    redirect("/auth/signin?next=/leaderboard");
  }

  const rows = await listLeaderboard(25);

  return (
    <div className="stack">
      <section className="pixel-panel">
        <p className="eyebrow">SEASON STANDINGS</p>
        <h1>Leaderboard</h1>
        <p>Only signed-in players can view rankings.</p>
      </section>

      <section className="pixel-panel">
        <div className="table-wrap">
          <table className="pixel-table">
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
                  <tr key={row.id}>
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
