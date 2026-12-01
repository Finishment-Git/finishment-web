import Link from "next/link";

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        backgroundColor: "#18181b",
        color: "#a1a1aa",
        padding: "32px 40px",
        borderTop: "1px solid #27272a",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          flexWrap: "wrap",
          gap: "16px 32px",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: "14px",
        }}
      >
        <p style={{ margin: 0 }}>
          © {year} Finishment LLC. All rights reserved.
        </p>
        <nav
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "20px",
            alignItems: "center",
          }}
          aria-label="Legal"
        >
          <Link
            href="/privacy"
            style={{ color: "#e4e4e7", textDecoration: "none" }}
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            style={{ color: "#e4e4e7", textDecoration: "none" }}
          >
            Terms of Service
          </Link>
          <a
            href="mailto:finishment@proton.me"
            style={{ color: "#ea580c", textDecoration: "none" }}
          >
            finishment@proton.me
          </a>
        </nav>
      </div>
    </footer>
  );
}