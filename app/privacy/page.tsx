import type { Metadata } from "next";
import LegalPageShell, { legalStyles as s } from "@/components/legal-page-shell";

export const metadata: Metadata = {
  title: "Privacy Policy | Finishment LLC",
  description:
    "Privacy Policy for Finishment LLC, including SMS and text messaging practices for order updates and customer care.",
};

const EFFECTIVE_DATE = "December 1, 2026";
const CONTACT_EMAIL = "finishment@proton.me";

export default function PrivacyPage() {
  return (
    <LegalPageShell title="Privacy Policy" effectiveDate={EFFECTIVE_DATE}>
      <p style={s.paragraph}>
        Finishment LLC (&quot;Finishment,&quot; &quot;we,&quot; &quot;us,&quot; or
        &quot;our&quot;) operates finishment.com and provides custom LVP, SPC, and
        related stair-nose and finishing products for flooring professionals and
        dealers. This Privacy Policy explains how we collect, use, and protect
        personal information when you visit our website, create a dealer account,
        place orders, or communicate with us. We are based in the Austin, Texas
        area.
      </p>

      <h2 style={s.sectionHeading}>Information we collect</h2>
      <p style={s.paragraph}>
        We may collect information you provide directly, including:
      </p>
      <ul style={s.list}>
        <li>
          Business and account details (company name, tax identifier where
          applicable, contact name, email, phone, shipping and billing addresses)
          when you register as a dealer or place orders
        </li>
        <li>
          Order and project details (product specifications, measurements, images
          you upload, notes, and payment-related information processed through our
          payment provider—we do not store full payment card numbers on our servers)
        </li>
        <li>
          Communications you send us (email, contact form messages, phone or text
          messages, and voicemail)
        </li>
        <li>
          Technical data such as browser type, device information, and general usage
          data collected through our hosting and analytics tools
        </li>
      </ul>

      <h2 style={s.sectionHeading}>How we use information</h2>
      <p style={s.paragraph}>We use personal information to:</p>
      <ul style={s.list}>
        <li>Create and manage dealer accounts and authenticate users</li>
        <li>Process, fulfill, and support custom product orders</li>
        <li>Communicate about orders, shipping, account issues, and customer care</li>
        <li>Improve our website, products, and services</li>
        <li>Comply with legal obligations and protect our rights</li>
      </ul>

      <h2 style={s.sectionHeading}>SMS and text messaging</h2>
      <p style={s.paragraph}>
        Finishment may send text messages only to individuals who have opted in to
        receive texts from us or who have contacted us and provided a mobile number
        in that context. Examples include order status updates, follow-up after
        voicemail, and replies to customer care inquiries.
      </p>
      <p style={s.paragraph}>
        Message and data rates may apply. Message frequency varies depending on
        your orders and interactions with us. Reply <strong>STOP</strong> to opt out
        of marketing or ongoing promotional texts at any time. Reply{" "}
        <strong>HELP</strong> for help regarding our text program.
      </p>
      <p style={s.paragraph}>
        <strong>
          We do not share mobile information, text opt-in data, or consent
          information with third parties or affiliates for their own marketing or
          promotional purposes.
        </strong>{" "}
        We may use service providers solely to deliver messages on our behalf and
        only as needed to operate our business (for example, telecommunications
        carriers and messaging platforms), under contractual obligations consistent
        with this policy.
      </p>

      <h2 style={s.sectionHeading}>Service providers</h2>
      <p style={s.paragraph}>
        We use trusted third-party providers for hosting, authentication, payment
        processing, email delivery, and telecommunications. These providers process
        data only to perform services for us and are not permitted to use your
        information for their unrelated marketing purposes. We do not sell your
        personal information.
      </p>

      <h2 style={s.sectionHeading}>Data retention and security</h2>
      <p style={s.paragraph}>
        We retain information for as long as needed to fulfill orders, maintain
        dealer accounts, resolve disputes, and meet legal requirements. We implement
        reasonable administrative, technical, and organizational measures designed to
        protect personal information; no method of transmission or storage is
        completely secure.
      </p>

      <h2 style={s.sectionHeading}>Your choices</h2>
      <p style={s.paragraph}>
        You may request access to or correction of account information by contacting
        us. You may opt out of marketing emails by using unsubscribe instructions in
        those messages. For text messages, use STOP as described above.
      </p>

      <h2 style={s.sectionHeading}>Children</h2>
      <p style={s.paragraph}>
        Our services are directed to businesses and adults. We do not knowingly
        collect personal information from children under 13.
      </p>

      <h2 style={s.sectionHeading}>Changes to this policy</h2>
      <p style={s.paragraph}>
        We may update this Privacy Policy from time to time. We will post the
        revised policy on this page and update the effective date above.
      </p>

      <h2 style={s.sectionHeading}>Contact us</h2>
      <p style={s.paragraph}>
        Questions about this Privacy Policy or our data practices:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: "#ea580c" }}>
          {CONTACT_EMAIL}
        </a>
        . Finishment LLC, finishment.com, Austin, TX area.
      </p>
    </LegalPageShell>
  );
}