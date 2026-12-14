import { useState } from "react";
import * as FaIcons from "react-icons/fa";
import { ArrowRight, Code2 } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal";
import StaggerReveal from "../components/StaggerReveal";
import { Button, Card, Section, SectionHeading, Skeleton } from "../components/ui";
import useApiResource from "../hooks/useApiResource";

function Services() {
  const { data, loading, error, retry } = useApiResource("/api/services");
  const [expandedService, setExpandedService] = useState(null);
  const services = data?.filter((service) => service.is_active) ?? [];

  return (
    <>
      <Section className="pt-[clamp(6rem,10vw,9rem)]">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="How I can help"
            title="Services"
            description="Focused support from early ideas through delivery."
          />
        </Reveal>

        {loading ? (
          <div className="mt-10 space-y-3">
            {[0, 1, 2].map((item) => (
              <Card key={item} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-control" />
                <div className="flex-1">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="mt-3 h-4 w-2/3" />
                </div>
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card className="mt-10" role="alert">
            <p className="text-body text-text-secondary">Services could not be loaded.</p>
            <Button className="mt-4" onClick={retry}>Retry</Button>
          </Card>
        ) : services.length === 0 ? (
          <Card className="mt-10 text-small text-text-secondary">No services are currently listed.</Card>
        ) : (
          <StaggerReveal className="mt-10 grid gap-4 md:grid-cols-2" step={60}>
            {services.map((service, index) => {
              const Icon = FaIcons[service.icon] || Code2;
              const isExpanded = expandedService === service.id;
              const descriptionId = `service-description-${service.id}`;

              return (
                <Card key={service.id} as="article" interactive className="h-full p-0">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={descriptionId}
                    onClick={() => setExpandedService(isExpanded ? null : service.id)}
                    className="flex w-full items-center gap-4 rounded-card p-5 text-left focus-visible:ring-2 focus-visible:ring-accent sm:p-6"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-control border border-border-subtle text-text-secondary">
                      <Icon aria-hidden="true" size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-caption text-text-secondary">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="mt-1 block text-h4 text-text-primary">{service.title}</span>
                    </span>
                    <span aria-hidden="true" className="text-text-secondary">
                      {isExpanded ? "−" : "+"}
                    </span>
                  </button>
                  <div
                    id={descriptionId}
                    hidden={!isExpanded}
                    className="border-t border-border-subtle px-5 pb-5 pt-4 sm:px-6 sm:pb-6"
                  >
                    {service.description && (
                      <p className="whitespace-pre-line text-small text-text-secondary">
                        {service.description}
                      </p>
                    )}
                    {service.price && (
                      <p className="mt-4 text-caption text-text-secondary">{service.price}</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </StaggerReveal>
        )}
      </Section>

      <Section className="pt-0">
        <Reveal>
          <Card className="relative overflow-hidden text-center">
            <div
              aria-hidden="true"
              className="accent-glow-bottom pointer-events-none absolute inset-0"
            />
            <div className="relative">
              <p className="text-small text-text-secondary">Have a project in mind?</p>
              <h2 className="mt-3 text-h2">Let’s talk about it.</h2>
              <Button as={Link} to="/contact" size="lg" className="mt-6">
                Contact
                <ArrowRight aria-hidden="true" size={16} />
              </Button>
            </div>
          </Card>
        </Reveal>
      </Section>
    </>
  );
}

export default Services;
