import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LogoutButton from "@/components/ui/LogoutButton";
import { getUserFromCookies } from "@/lib/auth/serverAuth";

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const currentUser = await getUserFromCookies(cookieStore);

  if (!currentUser) {
    redirect("/auth/signin?next=/profile");
  }

  return (
    <div className="stack">
      <section className="pixel-panel profile-head">
        <div className="avatar">
          {currentUser.name.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="eyebrow">PLAYER'S PROFILE</p>
          <h1>{currentUser.name}</h1>
          <p>{currentUser.email}</p>
        </div>
      </section>

      <section className="stat-grid">
        <article className="pixel-card stat-card">
          <h2>Best Score</h2>
          <p className="stat-number">
            {currentUser.stats.bestScore.toLocaleString()}
          </p>
        </article>
        <article className="pixel-card stat-card">
          <h2>Total Score</h2>
          <p className="stat-number">
            {currentUser.stats.totalScore.toLocaleString()}
          </p>
        </article>
        <article className="pixel-card stat-card">
          <h2>Games Played</h2>
          <p className="stat-number">{currentUser.stats.gamesPlayed}</p>
        </article>
      </section>

      <section className="pixel-panel">
        <h2>Account</h2>
        <p>Signed in and ready to compete on the leaderboard.</p>
        <div className="profile-actions">
          <LogoutButton />
        </div>
      </section>
    </div>
  );
}
