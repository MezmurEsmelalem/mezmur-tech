import { Link } from "react-router-dom";
import { Button, Section, SectionHeading } from "../components/ui";
import Reveal from "../components/Reveal";

const prose = "max-w-[70ch] text-small leading-relaxed text-text-secondary";
const heading = "mb-3 text-h4 text-text-primary";

function TermsOfService() {
  return (
    <Section className="pt-[clamp(6rem,10vw,9rem)]">
      <Reveal>
        <SectionHeading
          as="h1"
          eyebrow="Legal"
          title="Terms of Service"
          description="Effective Date: July 3, 2026"
        />
      </Reveal>

      <article className={`mx-auto mt-10 space-y-8 ${prose}`}>
        <section>
          <h2 className={heading}>Introduction</h2>
          <p>Welcome to <strong className="text-text-primary">Mezmur Tech</strong>. These Terms of Service govern your use of this website. By accessing or using this website, you agree to comply with these terms. If you do not agree with any part of these Terms, please discontinue using the website.</p>
        </section>

        <section>
          <h2 className={heading}>Website Purpose</h2>
          <p>Mezmur Tech is a personal website designed to showcase software development projects, technical skills, blog articles, and professional services. Visitors may browse the content, download the resume, view project demonstrations, and contact the owner for collaboration or freelance opportunities.</p>
        </section>

        <section>
          <h2 className={heading}>Acceptable Use</h2>
          <p>You agree to use this website responsibly and only for lawful purposes. You must not:</p>
          <ul className="mt-2 list-disc space-y-2 pl-6">
            <li>Attempt to gain unauthorized access to the website or server.</li>
            <li>Disrupt or interfere with the operation of the website.</li>
            <li>Copy, reproduce, or redistribute website content without permission.</li>
            <li>Use the website for fraudulent, abusive, or illegal activities.</li>
          </ul>
        </section>

        <section>
          <h2 className={heading}>Intellectual Property</h2>
          <p>Unless otherwise stated, all original content on this website-including source code samples, articles, graphics, logos, designs, portfolio content, and documentation-is the intellectual property of Mezmur Tech and is protected under applicable copyright laws.</p>
        </section>

        <section>
          <h2 className={heading}>Portfolio Projects</h2>
          <p>Projects displayed on this website may include personal, academic, freelance, or demonstration projects. Some client work may omit confidential information or proprietary source code.</p>
        </section>

        <section>
          <h2 className={heading}>Third-Party Links</h2>
          <p>This website may contain links to external websites, including GitHub, LinkedIn, or live project demonstrations. Mezmur Tech is not responsible for the content, security, availability, or privacy practices of these third-party websites.</p>
        </section>

        <section>
          <h2 className={heading}>Freelance Services</h2>
          <p>Information regarding software development services is provided for informational purposes. Any freelance engagement, pricing, project scope, timelines, and deliverables will be governed by a separate agreement between Mezmur Tech and the client.</p>
        </section>

        <section>
          <h2 className={heading}>Service Refund Policy</h2>
          <ol className="list-decimal space-y-5 pl-6">
            <li>
              <h3 className="text-small font-semibold text-text-primary">Full Refund</h3>
              <p>Available if the client cancels before development work has started.</p>
            </li>
            <li>
              <h3 className="text-small font-semibold text-text-primary">Partial Refund</h3>
              <p>May be available if the project is canceled after work has begun but before major deliverables are completed. The refunded amount is determined based on the work already completed.</p>
            </li>
            <li>
              <h3 className="text-small font-semibold text-text-primary">No Refund</h3>
              <p>After the final deliverable has been approved and delivered to the client.</p>
            </li>
          </ol>
        </section>

        <section>
          <h2 className={heading}>Disclaimer</h2>
          <p>The information presented on this website is provided in good faith. While reasonable efforts are made to keep the content accurate and up to date, no guarantees are made regarding its completeness, accuracy, or reliability.</p>
        </section>

        <section>
          <h2 className={heading}>Limitation of Liability</h2>
          <p>Mezmur Tech shall not be liable for any direct or indirect damages resulting from the use of this website or reliance on its content.</p>
        </section>

        <section>
          <h2 className={heading}>Changes to These Terms</h2>
          <p>These Terms of Service may be updated from time to time. Changes become effective immediately after they are published on this page.</p>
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

export default TermsOfService;
