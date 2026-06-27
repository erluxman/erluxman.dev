import { Link } from "react-router-dom";

export default function BlogComingSoon() {
  return (
    <div className="bg-aura flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <div className="animate-in">
        <p className="text-accent font-mono text-sm">/blog</p>
        <h1 className="text-ink mt-3 text-3xl font-semibold tracking-tight">
          Notes on code — coming soon
        </h1>
        <p className="text-ink-dim mx-auto mt-3 max-w-md text-sm">
          A markdown-powered blog is on the way, including the
          “100&nbsp;Days&nbsp;of&nbsp;Flutter” series.
        </p>
        <Link
          to="/"
          className="border-line bg-surface/60 text-ink-dim hover:text-ink hover:border-accent-soft mt-8 inline-block rounded-full border px-4 py-2 text-sm transition-colors"
        >
          ← Back home
        </Link>
      </div>
    </div>
  );
}
