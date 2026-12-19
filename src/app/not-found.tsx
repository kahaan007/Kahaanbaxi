import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "var(--space-gutter)", textAlign: "center" }}>
      <div>
        <h1 style={{ margin: 0, fontSize: "clamp(32px, 6vw, 64px)", fontWeight: 600, letterSpacing: "-0.03em" }}>Not here.</h1>
        <p style={{ color: "var(--color-text-muted)" }}>This page does not exist.</p>
        <Link href="/">Back to the start</Link>
      </div>
    </main>
  );
}
