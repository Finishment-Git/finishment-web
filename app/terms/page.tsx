import type { Metadata } from "next";
import LegalPageShell, { legalStyles as s } from "@/components/legal-page-shell";

export const metadata: Metadata = {
  title: "Terms of Service | Finishment LLC",
  description:
    "Terms of Service for Finishment LLC dealer ordering and custom stair-nose products, including SMS terms.",
};

const EFFECTIVE_DATE = "December 1, 2026";
const CONTACT_EMAIL = "finishment@proton.me";

export default function TermsPage() {
  return (
    <LegalPageShell title="Terms of Service" effectiveDate={EFFECTIVE_DATE}>
      <p style={s.paragraph}>
        These Terms of Service (&quot;Terms&quot;) govern your access to and use of
        finishment.com and related ordering services operated by Finishment LLC
        (&quot;Finishment,&quot; &quot;we,&quot; &quot;us,&quot; or &quot;our&quot;).
        By using our website, registering a dealer account, or placing an order, you
        agree to these Terms. If you do not agree, do not use our services.
      </p>

      <h2 style={s.sectionHeading}>Our services</h2>
      <p style={s.paragraph}>
        Finishment provides custom finishing solutions for floating-floor products,
        including LVP and SPC stair-nose and related custom fabrication for flooring
        professionals and authorized dealers. Product suitability depends on
        material type and project specifications you provide. We may decline or
        adjust work that does not meet our production requirements.
      </p>

      <h2 style={s.sectionHeading}>Dealer accounts</h2>
      <p style={s.paragraph}>
        Dealer registration may require business information and approval. You are
        responsible for maintaining accurate account data and safeguarding login
        credentials. You agree not to share account access except with authorized
        personnel in your organization. We may suspend or terminate accounts for
        violation of these Terms, fraud, or misuse.
      </p>

      <h2 style={s.sectionHeading}>Orders and custom products</h2>
      <p style={s.paragraph}>
        Orders for custom products are based on information, measurements, and
        materials you submit. You are responsible for verifying accuracy before
        submission. Lead times, pricing, and scope are confirmed as part of the
        order process. Because products are made to your specifications, acceptance
        of materials and approval of order details is essential. We may contact you
        to clarify project requirements.
      </p>

      <h2 style={s.sectionHeading}>Payment</h2>
      <p style={s.paragraph}>
        Payment terms are presented at checkout or as otherwise agreed for your
        account. You authorize us and our payment processors to charge the payment
        method you provide for orders, applicable taxes, and agreed fees. Failed or
        disputed charges may delay production or shipment.
      </p>

      <h2 style={s.sectionHeading}>Shipping, delivery, and returns</h2>
      <p style={s.paragraph}>
        Shipping methods, costs, and delivery timelines depend on order size,
        destination, and carrier availability. Risk of loss may pass upon delivery
        to the carrier according to the shipping terms shown for your order. Because
        many items are custom-made, returns and cancellations are limited except
        where required by law or where we expressly agree in writing (for example,
        documented damage in transit or production defects). Report shipping damage
        promptly with documentation as instructed when you receive your order.
      </p>

      <h2 style={s.sectionHeading}>SMS terms</h2>
      <p style={s.paragraph}>
        By providing your mobile number and opting in, or by contacting us and
        requesting text communication, you agree to receive text messages from
        Finishment related to order updates, voicemail follow-up, customer care
        replies, and similar service-related purposes—not unsolicited marketing
        unless you have separately opted in to promotional texts.
      </p>
      <p style={s.paragraph}>
        Message and data rates may apply. Message frequency varies. Reply{" "}
        <strong>STOP</strong> to opt out. Reply <strong>HELP</strong> for help. For
        support regarding text messages, contact us at{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: "#ea580c" }}>
          {CONTACT_EMAIL}
        </a>
        .
      </p>
      <p style={s.paragraph}>
        Mobile information and text opt-in data are not shared with third parties or
        affiliates for marketing or promotional purposes. Messaging is supported by
        service providers acting on our behalf to deliver communications.
      </p>

      <h2 style={s.sectionHeading}>Intellectual property</h2>
      <p style={s.paragraph}>
        Content on our website, including text, graphics, logos, and design, is owned
        by Finishment or its licensors and protected by applicable intellectual
        property laws. You may not copy, modify, or distribute our content except as
        necessary to use the site for its intended purpose.
      </p>

      <h2 style={s.sectionHeading}>Disclaimer of warranties</h2>
      <p style={s.paragraph}>
        Our website and services are provided &quot;as is&quot; and &quot;as
        available&quot; to the fullest extent permitted by law. We disclaim implied
        warranties of merchantability, fitness for a particular purpose, and
        non-infringement except where such disclaimers are not permitted.
      </p>

      <h2 style={s.sectionHeading}>Limitation of liability</h2>
      <p style={s.paragraph}>
        To the maximum extent permitted by law, Finishment LLC and its owners,
        employees, and agents will not be liable for any indirect, incidental,
        special, consequential, or punitive damages, or for lost profits or data,
        arising from your use of our services or products. Our total liability for
        any claim arising out of these Terms or an order will not exceed the amount
        you paid to us for the specific order giving rise to the claim, except where
        liability cannot be limited under applicable law.
      </p>

      <h2 style={s.sectionHeading}>Indemnification</h2>
      <p style={s.paragraph}>
        You agree to indemnify and hold harmless Finishment from claims arising from
        your misuse of the site, violation of these Terms, or inaccurate information
        you provide for custom work.
      </p>

      <h2 style={s.sectionHeading}>Governing law</h2>
      <p style={s.paragraph}>
        These Terms are governed by the laws of the State of Texas, without regard to
        conflict-of-law principles. Any dispute shall be brought in courts located
        in Texas, unless otherwise required by law.
      </p>

      <h2 style={s.sectionHeading}>Changes</h2>
      <p style={s.paragraph}>
        We may update these Terms from time to time. Continued use of our services
        after changes are posted constitutes acceptance of the revised Terms.
      </p>

      <h2 style={s.sectionHeading}>Contact</h2>
      <p style={s.paragraph}>
        Finishment LLC — finishment.com — Austin, TX area. Email:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: "#ea580c" }}>
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </LegalPageShell>
  );
}