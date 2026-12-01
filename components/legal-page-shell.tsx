import Navbar from "@/components/navbar";
import SiteFooter from "@/components/site-footer";

const sectionHeadingStyle: React.CSSProperties = {
  fontSize: "22px",
  fontWeight: 700,
  color: "#111827",
  marginTop: "40px",
  marginBottom: "12px",
};

const paragraphStyle: React.CSSProperties = {
  fontSize: "16px",
  lineHeight: 1.7,
  color: "#4b5563",
  marginBottom: "16px",
};

const listStyle: React.CSSProperties = {
  fontSize: "16px",
  lineHeight: 1.7,
  color: "#4b5563",
  marginBottom: "16px",
  paddingLeft: "24px",
};

export const legalStyles = {
  sectionHeading: sectionHeadingStyle,
  paragraph: paragraphStyle,
  list: listStyle,
};

export default function LegalPageShell({
  title,
  effectiveDate,
  children,
}: {
  title: string;
  effectiveDate: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen flex flex-col">
      <Navbar />
      <article
        style={{
          flex: 1,
          backgroundColor: "#f9fafb",
          padding: "48px 24px 80px",
        }}
      >
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <h1
            style={{
              fontSize: "40px",
              fontWeight: "bold",
              color: "#111827",
              marginBottom: "8px",
              lineHeight: 1.2,
            }}
          >
            {title}
          </h1>
          <p
            style={{
              fontSize: "14px",
              color: "#6b7280",
              marginBottom: "32px",
            }}
          >
            Effective date: {effectiveDate}
          </p>
          {children}
        </div>
      </article>
      <SiteFooter />
    </main>
  );
}