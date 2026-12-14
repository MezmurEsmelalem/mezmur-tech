import { useEffect, useState } from "react";
import { ArrowDownToLine } from "lucide-react";
import { FaLinkedin } from "react-icons/fa";
import api from "../api/axios";
import Reveal from "../components/Reveal";
import {
  Button,
  Card,
  Section,
  SectionHeading,
  Skeleton,
} from "../components/ui";
import useApiResource from "../hooks/useApiResource";

function About() {
  const { data, loading, error, retry } = useApiResource("/api/abouts");
  const about = data?.[0];
  const [cvUrl, setCvUrl] = useState("");
  const [cvError, setCvError] = useState(false);
  const [cvAttempt, setCvAttempt] = useState(0);

  useEffect(() => {
    if (!about?.id || !about.cv_file) return undefined;
    let active = true;

    api
      .get(`/api/download-cv/${about.id}`)
      .then((response) => {
        if (active && typeof response.data?.url === "string") {
          setCvUrl(response.data.url);
          setCvError(false);
        }
      })
      .catch(() => {
        if (active) setCvError(true);
      });

    return () => {
      active = false;
    };
  }, [about?.cv_file, about?.id, cvAttempt]);

  return (
    <Section className="pt-[clamp(6rem,10vw,9rem)]">
      {loading ? (
        <>
          <div className="mb-10">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-12 w-2/3" />
            <Skeleton className="mt-4 h-5 w-1/2" />
          </div>
          <div className="grid gap-8 md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
            <Skeleton className="aspect-[4/5] w-full rounded-card" />
            <Card className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </Card>
          </div>
        </>
      ) : error ? (
        <Card role="alert">
          <p className="text-body text-text-secondary">About information could not be loaded.</p>
          <Button className="mt-4" onClick={retry}>Retry</Button>
        </Card>
      ) : !about ? (
        <Card>
          <SectionHeading as="h1" eyebrow="About" title="About me" />
          <p className="mt-4 text-small text-text-secondary">No About information is available yet.</p>
        </Card>
      ) : (
        <>
          <Reveal>
            <SectionHeading
              as="h1"
              eyebrow="About"
              title={about.title || "About me"}
              description={about.subtitle || undefined}
            />
          </Reveal>

          <div className="mt-10 grid items-start gap-8 md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
            <Reveal className="md:sticky md:top-24">
              <div className="aspect-[4/5] overflow-hidden rounded-card border border-border-subtle bg-surface-card shadow-top">
                {about.image ? (
                  <img
                    src={about.image}
                    alt={about.title || "Portrait"}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-small text-text-secondary">
                    No portrait available
                  </div>
                )}
              </div>
              {(about.email || about.phone || about.location) && (
                <Card className="mt-4 space-y-3 p-5">
                  {about.email && (
                    <p className="break-all text-small text-text-secondary">
                      <span className="text-text-primary">Email</span>
                      <br />
                      <a className="hover:text-text-primary" href={`mailto:${about.email}`}>{about.email}</a>
                    </p>
                  )}
                  {about.phone && (
                    <p className="text-small text-text-secondary">
                      <span className="text-text-primary">Phone</span>
                      <br />
                      <a className="hover:text-text-primary" href={`tel:${about.phone}`}>{about.phone}</a>
                    </p>
                  )}
                  {about.location && (
                    <p className="text-small text-text-secondary">
                      <span className="text-text-primary">Location</span>
                      <br />
                      {about.location}
                    </p>
                  )}
                  <a
                    href="https://www.linkedin.com/in/mezmur-esmelalem-231860416"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-small text-text-secondary hover:text-text-primary"
                  >
                    <FaLinkedin aria-hidden="true" size={16} />
                    LinkedIn
                  </a>
                </Card>
              )}
            </Reveal>

            <Reveal delay={90}>
              <article className="max-w-[65ch]">
                <h2 className="text-h3">The story</h2>
                {about.description ? (
                  <div className="mt-5 space-y-5 whitespace-pre-line text-body leading-relaxed text-text-secondary">
                    {about.description}
                  </div>
                ) : (
                  <p className="mt-5 text-small text-text-secondary">
                    A longer introduction has not been added yet.
                  </p>
                )}
                {about.cv_file && (
                  <div className="mt-8">
                    {cvUrl ? (
                      <Button as="a" href={cvUrl} target="_blank" rel="noopener noreferrer" variant="secondary">
                        <ArrowDownToLine aria-hidden="true" size={16} />
                        Download CV
                      </Button>
                    ) : cvError ? (
                      <div role="alert">
                        <p className="mb-3 text-small text-text-secondary">
                          The CV could not be prepared for download.
                        </p>
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setCvError(false);
                            setCvAttempt((attempt) => attempt + 1);
                          }}
                        >
                          Retry CV
                        </Button>
                      </div>
                    ) : (
                      <Button disabled loading variant="secondary">Preparing CV</Button>
                    )}
                  </div>
                )}
              </article>
            </Reveal>
          </div>
        </>
      )}
    </Section>
  );
}

export default About;
