export const metadata = { title: "Privacy Policy | IskoFinder" };
const sections = [
  [
    "What we collect",
    "If you sign in with Google, we receive your name, email address and profile picture link. We also store your chosen nickname and your quiz and mock exam scores. If you send a report about a listing, we store your message.",
  ],
  [
    "How we use it",
    "To sign you in, save your progress and show the weekly leaderboard. The leaderboard shows only your nickname and XP, so please do not use your real name. We do not sell your data or show ads.",
  ],
  [
    "Stored on your device",
    "Your browser stores your sign-in session, saved listings and checklist choices.",
  ],
  [
    "Services we use",
    "Supabase (database and sign-in), Vercel (hosting), Google (sign-in and fonts) and the Tailwind CSS CDN. These services may process technical data such as your IP address.",
  ],
  [
    "Your choices",
    "You can use the listings and try the trainer without signing in. To see, correct or delete your account and data, email us.",
  ],
  [
    "Younger users",
    "If you are under 18, ask a parent or guardian before signing in.",
  ],
];
export default function Privacy() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-black">Privacy Policy</h1>
      <p className="text-sm">
        IskoFinder is a student-made project by Axl Nash Alcoba. Last updated
        December 28, 2026.
      </p>
      {sections.map(([t, body]) => (
        <section key={t}>
          <h2 className="h2">{t}</h2>
          <p>{body}</p>
        </section>
      ))}
      <h2 className="h2">Contact</h2>
      <p>
        <a className="link" href="mailto:axlnash.alcoba07@gmail.com">
          axlnash.alcoba07@gmail.com
        </a>
      </p>
    </div>
  );
}
