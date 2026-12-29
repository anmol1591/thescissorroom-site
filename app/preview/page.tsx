import Link from "next/link";

export const metadata = {
  title: "Local preview",
  robots: { index: false, follow: false },
};

export default function PreviewPage() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        margin: 0,
        padding: "1rem",
        background: "#111",
        color: "#f4efe6",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", marginBottom: "0.75rem" }}>
        <strong>The Scissor Room · local preview</strong>
        <Link href="/" style={{ color: "#3ec6f0" }}>
          Open full site
        </Link>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 390px",
          gap: "1rem",
          alignItems: "start",
        }}
      >
        <section>
          <p style={{ margin: "0 0 0.5rem", fontSize: 13, opacity: 0.75 }}>Desktop</p>
          <iframe
            title="Desktop preview"
            src="/"
            style={{ width: "100%", height: "calc(100dvh - 5rem)", border: "1px solid #333", borderRadius: 12, background: "#000" }}
          />
        </section>
        <section>
          <p style={{ margin: "0 0 0.5rem", fontSize: 13, opacity: 0.75 }}>Mobile</p>
          <iframe
            title="Mobile preview"
            src="/"
            style={{ width: 390, height: "calc(100dvh - 5rem)", border: "1px solid #333", borderRadius: 24, background: "#000" }}
          />
        </section>
      </div>
    </main>
  );
}
