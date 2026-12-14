import { Link } from "react-router-dom";
import { Button, Section, SectionHeading } from "../components/ui";
import Reveal from "../components/Reveal";

const prose = "max-w-[70ch] text-small leading-relaxed text-text-secondary";
const heading = "mb-3 text-h4 text-text-primary";

function PrivacyPolicy() {
  return (
    <Section className="pt-[clamp(6rem,10vw,9rem)]">
      <Reveal>
        <SectionHeading
          as="h1"
          eyebrow="Legal"
          title="Privacy Policy"
          description="Effective Date: July 3, 2026"
        />
      </Reveal>

      <article className={`mx-auto mt-10 space-y-8 ${prose}`}>
        <section>
          <h2 className={heading}>Introduction</h2>
          <p>
            <strong className="text-text-primary">Mezmur Tech</strong> respects your privacy and is committed to protecting any personal information you provide while using this website.
          </p>
        </section>

        <section>
          <h2 className={heading}>Information We Collect</h2>
          <p>Depending on how you interact with the website, we may collect:</p>
          <ul className="mt-2 list-disc space-y-2 pl-6">
            <li>Name</li>
            <li>Email Address</li>
            <li>Phone Number(if provided)</li>
            <li>Messages submitted through the contact form</li>
            <li>Browser type</li>
            <li>Device information</li>
            <li>IP address</li>
            <li>Website usage statistics</li>
          </ul>
        </section>

        <section>
          <h2 className={heading}>How We Use Your Information</h2>
          <p>The information collected may be used to:</p>
          <ul className="mt-2 list-disc space-y-2 pl-6">
            <li>Respond to inquiries submitted through the contact form.</li>
            <li>Communicate regarding freelance opportunities or collaborations.</li>
            <li>Improve website functionality and user experience.</li>
            <li>Maintain website security.</li>
          </ul>
          <p className="mt-2">We do not sell, rent, or trade your personal information.</p>
        </section>

        <section>
          <h2 className={heading}>Contact Form</h2>
          <p>Information submitted through the contact form is stored securely and used solely for responding to your inquiry or request.</p>
        </section>

        <section>
          <h2 className={heading}>Resume Download</h2>
          <p>Visitors may download the resume provided on this website. Downloading the resume does not require visitors to submit personal information.</p>
        </section>

        <section>
          <h2 className={heading}>Cookies</h2>
          <p>This website may use cookies or similar technologies to improve browsing experience and analyze website usage. You may disable cookies through your browser settings if you prefer.</p>
        </section>

        <section>
          <h2 className={heading}>Third-Party Links</h2>
          <p>This website may contain links to external services such as GitHub, LinkedIn, and live project demonstrations. These websites maintain their own privacy policies, and Mezmur Tech is not responsible for their practices.</p>
        </section>

        <section>
          <h2 className={heading}>Data Security</h2>
          <p>Reasonable technical and organizational measures are implemented to help protect collected information. However, no method of transmission over the Internet can be guaranteed to be completely secure.</p>
        </section>

        <section>
          <h2 className={heading}>Your Rights</h2>
          <p>You may request to:</p>
          <ul className="mt-2 list-disc space-y-2 pl-6">
            <li>Access the personal information you have submitted.</li>
            <li>Correct inaccurate information.</li>
            <li>Request deletion of information submitted through the contact form, where applicable.</li>
          </ul>
        </section>

        <section>
          <h2 className={heading}>Changes to This Policy</h2>
          <p>This Privacy Policy may be updated periodically. Any revisions will be posted on this page with an updated effective date.</p>
        </section>

        <section>
          <h2 className={heading}>Contact</h2>
          <p>If you have any questions regarding these Terms of Service, please contact:</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button as={Link} to="/contact">Make Contact</Button>
            <a
              href="mailto:mezmurbusiness@gmail.com"
              className="text-small text-text-secondary hover:text-text-primary"
            >
              Email Me
            </a>
          </div>
        </section>
      </article>
    </Section>
  );
}

export default PrivacyPolicy;
