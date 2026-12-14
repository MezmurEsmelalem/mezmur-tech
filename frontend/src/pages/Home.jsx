import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Layers3,
  Sparkles,
} from "lucide-react";
import api from "../api/axios";
import Reveal from "../components/Reveal";
import StaggerReveal from "../components/StaggerReveal";
import {
  Badge,
  Button,
  Card,
  Container,
  Section,
  SectionHeading,
  Skeleton,
} from "../components/ui";

const HERO_NAME = "Mezmur Esmelalem";
const HERO_TITLE = "I build thoughtful products for the web";
const HERO_SUPPORT =
  "I turn complex ideas into clear, useful experiences for people and the teams behind them.";

const initialData = {
  projects: undefined,
  skills: undefined,
  services: undefined,
  blogs: undefined,
  about: undefined,
};

function usePortfolioData() {
  const [data, setData] = useState({ ...initialData });
  const [cvUrl, setCvUrl] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const endpoints = [
      ["projects", "/api/projects"],
      ["skills", "/api/skills"],
      ["services", "/api/services"],
      ["blogs", "/api/blogs"],
      ["about", "/api/abouts"],
    ];

    endpoints.forEach(async ([key, path]) => {
      try {
        const response = await api.get(path);
        if (!active) return;

        const value = Array.isArray(response.data) ? response.data : [];
        if (key === "projects") {
          value.sort((a, b) => {
            const dateDifference =
              new Date(b.created_at ?? 0).getTime() -
              new Date(a.created_at ?? 0).getTime();

            return dateDifference || Number(b.id) - Number(a.id);
          });
        }
        if (key === "services") {
          setData((current) => ({
            ...current,
            services: value.filter((service) => service.is_active),
          }));
          return;
        }

        setData((current) => ({ ...current, [key]: value }));

        if (key === "about" && value[0]?.id && value[0]?.cv_file) {
          try {
            const cvResponse = await api.get(`/api/download-cv/${value[0].id}`);
            if (active && typeof cvResponse.data?.url === "string") {
              setCvUrl(cvResponse.data.url);
            }
          } catch {
            if (active) setCvUrl("");
          }
        }
      } catch {
        if (active) setData((current) => ({ ...current, [key]: null }));
      }
    });

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setData({ ...initialData });
    setCvUrl("");
    setAttempt((current) => current + 1);
  }, []);

  return { data, cvUrl, retry };
}

function AnimatedCount({ value, label }) {
  return (
    <span
      aria-label={`${value} ${label}`}
      className="block min-h-[3.5rem] font-sans text-5xl font-medium tracking-[-0.06em] tabular-nums text-text-primary"
    >
      {value}
    </span>
  );
}

function StatCard({ title, data, description, retry }) {
  if (data === null) {
    return (
      <Card as="article" className="col-span-1 min-h-44 p-5" role="alert">
        <p className="text-caption text-text-secondary">{title}</p>
        <p className="mt-3 text-small text-text-secondary">Data could not be loaded.</p>
        <Button className="mt-3" size="sm" variant="secondary" onClick={retry}>Retry</Button>
      </Card>
    );
  }

  return (
    <Card
      as="article"
      interactive
      className="spotlight-card relative col-span-1 min-h-44 overflow-hidden p-5"
    >
      <p className="text-caption text-text-secondary">{title}</p>
      {data === undefined ? (
        <Skeleton className="mt-4 h-10 w-20" />
      ) : data.length ? (
        <div className="mt-3">
          <AnimatedCount value={data.length} label={title.toLowerCase()} />
        </div>
      ) : (
        <p className="mt-5 text-h4 text-text-secondary">No data yet</p>
      )}
      <p className="mt-2 text-small text-text-secondary">{description}</p>
    </Card>
  );
}

function HeroWords({ text, startDelay = 0 }) {
  const words = text.match(/\S+\s*/g) ?? [];

  return words.map((word, index) => {
    const keyWord = word.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase() === "web";

    return (
      <span
        key={`${word}-${index}`}
        className={`hero-word ${keyWord ? "hero-sweep" : ""}`}
        style={{ animationDelay: `${startDelay + index * 70}ms` }}
      >
        {word}
      </span>
    );
  });
}

function ProjectImage({ project, className = "", eager = false }) {
  const image = Array.isArray(project.images) ? project.images[0] : null;

  if (!image) {
    return (
      <div
        role="img"
        aria-label={`${project.name} has no project image`}
        className={`grid place-items-center bg-background-raised text-text-secondary ${className}`}
      >
        <Layers3 aria-hidden="true" size={28} strokeWidth={1.25} />
      </div>
    );
  }

  return (
    <img
      src={image}
      alt={`${project.name} preview`}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      className={`bg-background-raised object-cover ${className}`}
    />
  );
}

function ProjectDistribution({ projects }) {
  const typeCounts = new Map();
  const statusCounts = new Map();

  projects.forEach((project) => {
    if (project.type) {
      typeCounts.set(project.type, (typeCounts.get(project.type) ?? 0) + 1);
    }
    if (project.status) {
      statusCounts.set(
        project.status,
        (statusCounts.get(project.status) ?? 0) + 1,
      );
    }
  });

  const groups = [
    ...[...typeCounts].map(([label, count]) => ({ group: "Type", label, count })),
    ...[...statusCounts].map(([label, count]) => ({ group: "Status", label, count })),
  ];
  const maxCount = Math.max(1, ...groups.map((item) => item.count));

  return (
    <Card
      as="article"
      interactive
      className="spotlight-card relative col-span-2 row-span-2 min-h-64 overflow-hidden p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-caption text-text-secondary">Projects</p>
          <h3 className="mt-2 text-h4">A closer look</h3>
        </div>
        <Code2 aria-hidden="true" className="text-text-muted" size={19} />
      </div>

      {projects.length === 0 ? (
        <p className="mt-8 text-small text-text-secondary">No projects yet.</p>
      ) : groups.length === 0 ? (
        <p className="mt-8 text-small text-text-secondary">
          Project type and status are not available.
        </p>
      ) : (
        <>
          <div
            role="img"
            aria-label={`Project distribution: ${groups.map(({ group, label, count }) => `${count} ${group.toLowerCase()} ${label}`).join(", ")}`}
            className="mt-7 space-y-4"
          >
            {groups.slice(0, 6).map(({ group, label, count }) => (
              <div key={`${group}-${label}`}>
                <div className="mb-1.5 flex justify-between gap-4 text-caption">
                  <span className="text-text-secondary">{label}</span>
                  <span className="tabular-nums text-text-secondary">{count}</span>
                </div>
                <div className="h-1 overflow-hidden rounded-pill bg-background-raised">
                  <div
                    className="h-full rounded-pill bg-accent"
                    style={{ width: `${(count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <ul className="sr-only">
            {groups.map(({ group, label, count }) => (
              <li key={`alternative-${group}-${label}`}>
                {group}: {label}, {count} projects
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-6 text-small text-text-secondary">
        Project mix by the categories already in the portfolio.
      </p>
    </Card>
  );
}

function SkillCategories({ skills }) {
  if (skills.length === 0) {
    return <p className="text-small text-text-secondary">No skills added yet.</p>;
  }

  const categories = new Map();
  skills.forEach((skill) => {
    const category = skill.type?.trim();
    if (!category) return;
    categories.set(category, [...(categories.get(category) ?? []), skill.name]);
  });

  if (categories.size === 0) {
    return <p className="text-small text-text-secondary">Skill categories are unavailable.</p>;
  }

  return (
    <div className="mt-5 space-y-5">
      {[...categories].map(([category, names]) => (
        <div key={category}>
          <h4 className="mb-3 text-caption font-medium text-text-secondary">
            {category}
          </h4>
          <StaggerReveal className="flex flex-wrap gap-2" step={45}>
            {names.map((name, index) => (
              <Badge key={`${category}-${name}-${index}`}>{name}</Badge>
            ))}
          </StaggerReveal>
        </div>
      ))}
    </div>
  );
}

function Home() {
  const { data, cvUrl, retry } = usePortfolioData();
  const heroRef = useRef(null);
  const projects = data.projects ?? [];
  const selectedProjects = projects.slice(0, 4);
  const services = data.services ?? [];
  const skills = data.skills ?? [];
  const about = data.about?.[0];
  const serviceIcons = [Code2, Layers3, Sparkles, ArrowUpRight];

  const handleHeroPointerMove = (event) => {
    if (
      event.pointerType === "touch" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--pointer-x",
      `${event.clientX - bounds.left}px`,
    );
    event.currentTarget.style.setProperty(
      "--pointer-y",
      `${event.clientY - bounds.top}px`,
    );
  };

  const description =
    about?.description?.trim() || HERO_SUPPORT;
  const aboutTeaser =
    description.length > 240 ? `${description.slice(0, 237).trimEnd()}…` : description;

  return (
    <div className="overflow-hidden">
      <section
        ref={heroRef}
        onPointerMove={handleHeroPointerMove}
        className="hero-spotlight relative flex min-h-[100svh] flex-col overflow-hidden bg-background-base px-container pb-0 pt-28 sm:pt-32"
      >
        <div
          aria-hidden="true"
          className="hero-accent-glow pointer-events-none absolute inset-0 z-0"
        />
        <div
          aria-hidden="true"
          className="hero-grid pointer-events-none absolute inset-0 z-0"
        />

        <Container className="relative z-10 flex w-full flex-1 flex-col items-center text-center">
          <div className="my-auto w-full py-16 sm:py-20">
            <h1 className="mx-auto max-w-[72rem] text-display font-medium">
              <span className="block">
                <HeroWords text={HERO_NAME} />
              </span>
              <span className="mt-2 block text-text-secondary">
                <HeroWords text={HERO_TITLE} startDelay={HERO_NAME.split(" ").length * 70} />
              </span>
            </h1>

            <p className="mx-auto mt-8 max-w-xl text-body text-text-secondary sm:text-[1.0625rem]">
              {HERO_SUPPORT}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button as={Link} to="/projects" size="lg">
                View projects
                <ArrowRight aria-hidden="true" size={16} />
              </Button>
              {cvUrl && (
                <Button
                  as="a"
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="lg"
                >
                  Download CV
                  <ArrowDownRight aria-hidden="true" size={16} />
                </Button>
              )}
            </div>
          </div>

          <div className="relative z-10 w-full max-w-5xl motion-safe:translate-y-16 motion-safe:sm:translate-y-24">
            <Card className="overflow-hidden p-0">
              {data.projects === undefined ? (
                <div className="grid gap-6 p-5 sm:grid-cols-[1.1fr_0.9fr] sm:p-8">
                  <Skeleton className="aspect-[16/10] w-full rounded-card" />
                  <div className="flex flex-col justify-center gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              ) : selectedProjects[0] ? (
                <Link
                  to="/projects"
                  className="group grid text-left sm:grid-cols-[1.1fr_0.9fr]"
                >
                  <div className="aspect-[16/10] overflow-hidden border-b border-border-subtle bg-background-raised sm:border-b-0 sm:border-r">
                    <ProjectImage
                      project={selectedProjects[0]}
                      eager
                      className="h-full w-full transition-opacity duration-slow group-hover:opacity-80"
                    />
                  </div>
                  <div className="flex min-h-48 flex-col justify-center p-6 sm:p-10">
                    <p className="text-caption text-text-muted">Selected work</p>
                    <h2 className="mt-3 text-h3 text-text-primary">
                      {selectedProjects[0].name}
                    </h2>
                    {selectedProjects[0].description && (
                      <p className="mt-3 line-clamp-2 text-small text-text-secondary">
                        {selectedProjects[0].description}
                      </p>
                    )}
                    <span className="mt-6 inline-flex items-center gap-2 text-small text-text-primary">
                      Explore projects
                      <ArrowUpRight aria-hidden="true" size={15} />
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="grid gap-6 p-5 sm:grid-cols-[1.1fr_0.9fr] sm:p-8">
                  <Skeleton className="aspect-[16/10] w-full rounded-card" />
                  <div className="flex flex-col justify-center gap-4">
                    <p className="text-caption text-text-muted">Selected work</p>
                    <p className="text-small text-text-secondary">
                      Project previews will appear here when available.
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </Container>
      </section>

      <Section id="at-a-glance">
        <Reveal>
          <SectionHeading
            eyebrow="A snapshot"
            title="At a glance"
            description="A few signals from the work and skills already in the portfolio."
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Reveal className="col-span-2 row-span-2">
            {data.projects === undefined ? (
              <Card className="h-full min-h-72 p-6">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="mt-8 h-4 w-full" />
                <Skeleton className="mt-4 h-1 w-3/4" />
                <Skeleton className="mt-7 h-4 w-2/3" />
                <Skeleton className="mt-4 h-1 w-1/2" />
              </Card>
            ) : data.projects === null ? null : (
              <ProjectDistribution projects={projects} />
            )}
          </Reveal>

          <StatCard
            title="Projects"
            data={data.projects}
            description="Selected work and experiments."
            retry={retry}
          />
          <StatCard
            title="Skills"
            data={data.skills}
            description="Tools and areas of focus."
            retry={retry}
          />
          <StatCard
            title="Services"
            data={data.services}
            description="Ways I can help teams ship."
            retry={retry}
          />
          <StatCard
            title="Published writing"
            data={data.blogs}
            description="Articles shared on the site."
            retry={retry}
          />

          <Reveal className="col-span-2 lg:col-span-4">
            {data.skills === undefined ? (
              <Card className="min-h-48">
                <Skeleton className="h-5 w-32" />
                <div className="mt-6 flex gap-3">
                  <Skeleton className="h-8 w-24 rounded-pill" />
                  <Skeleton className="h-8 w-32 rounded-pill" />
                  <Skeleton className="h-8 w-20 rounded-pill" />
                </div>
              </Card>
            ) : data.skills === null ? (
              <Card role="alert" className="min-h-48">
                <p className="text-small text-text-secondary">Skills could not be loaded.</p>
                <Button className="mt-4" variant="secondary" onClick={retry}>Retry</Button>
              </Card>
            ) : (
              <Card
                as="article"
                interactive
                className="spotlight-card relative min-h-48 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-caption text-text-secondary">Skills</p>
                    <h3 className="mt-2 text-h4">Tools I work with</h3>
                  </div>
                  <Layers3 aria-hidden="true" className="text-text-muted" size={19} />
                </div>
                <SkillCategories skills={skills} />
              </Card>
            )}
          </Reveal>
        </div>
      </Section>

      <Section id="projects">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <SectionHeading
              eyebrow="Selected work"
              title="Projects"
              description="A selection of things I’ve designed, built, and shipped."
            />
            <Button as={Link} to="/projects" variant="ghost">
              View all
              <ArrowRight aria-hidden="true" size={16} />
            </Button>
          </div>
        </Reveal>

        {data.projects === undefined ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <Card key={item} className="p-3">
                <Skeleton className="aspect-[16/10] w-full rounded-card" />
                <Skeleton className="mt-4 h-5 w-1/2" />
                <Skeleton className="mt-3 h-4 w-2/3" />
              </Card>
            ))}
          </div>
        ) : data.projects === null || selectedProjects.length === 0 ? (
          <div className="mt-10">
            <p className="text-small text-text-secondary">
              {data.projects === null
                ? "Projects are temporarily unavailable."
                : "No projects have been added yet."}
            </p>
            {data.projects === null && (
              <Button className="mt-4" variant="secondary" onClick={retry}>Retry projects</Button>
            )}
          </div>
        ) : (
          <StaggerReveal className="mt-10 grid gap-5 sm:grid-cols-2" step={70}>
            {selectedProjects.map((project) => (
              <Link
                key={project.id}
                to="/projects"
                className="group block rounded-card focus-visible:outline"
              >
                <Card
                  as="article"
                  interactive
                  className="spotlight-card relative overflow-hidden p-3"
                >
                  <div className="aspect-[16/10] overflow-hidden rounded-card bg-background-raised">
                    <ProjectImage
                      project={project}
                      className="h-full w-full transition-opacity duration-slow group-hover:opacity-80"
                    />
                  </div>
                  <div className="flex items-start justify-between gap-4 px-2 pb-2 pt-5">
                    <div className="min-w-0">
                      <h3 className="truncate text-h4">{project.name}</h3>
                      {project.type && (
                        <p className="mt-2 text-small text-text-secondary">
                          {project.type}
                        </p>
                      )}
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-text-muted transition-opacity group-hover:text-text-primary"
                      size={17}
                    />
                  </div>
                </Card>
              </Link>
            ))}
          </StaggerReveal>
        )}
      </Section>

      <Section id="skills">
        <Reveal>
          <SectionHeading
            eyebrow="Capabilities"
            title="Skills"
            description="A practical mix of technologies and disciplines from the current portfolio."
          />
        </Reveal>
        {data.skills === undefined ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <Card key={item}>
                <Skeleton className="h-5 w-28" />
                <Skeleton className="mt-5 h-8 w-3/4 rounded-pill" />
              </Card>
            ))}
          </div>
        ) : data.skills === null ? (
          <p className="mt-8 text-small text-text-secondary">
            Skills are temporarily unavailable.{" "}
            <button type="button" className="underline hover:text-text-primary" onClick={retry}>Retry</button>
          </p>
        ) : skills.length === 0 ? (
          <p className="mt-8 text-small text-text-secondary">
            No skills have been added yet.
          </p>
        ) : (
          <Card className="mt-10">
            <SkillCategories skills={skills} />
          </Card>
        )}
      </Section>

      <Section id="services">
        <Reveal>
          <SectionHeading
            eyebrow="How I can help"
            title="Services"
            description="Focused support from early ideas through delivery."
          />
        </Reveal>
        {data.services === undefined ? (
          <div className="mt-8 space-y-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-16 w-full rounded-card" />
            ))}
          </div>
        ) : data.services === null ? (
          <p className="mt-8 text-small text-text-secondary">
            Services are temporarily unavailable.{" "}
            <button type="button" className="underline hover:text-text-primary" onClick={retry}>Retry</button>
          </p>
        ) : services.length === 0 ? (
          <p className="mt-8 text-small text-text-secondary">
            No services are currently listed.
          </p>
        ) : (
          <StaggerReveal className="mt-8 divide-y divide-border-subtle border-y border-border-subtle" step={55}>
            {services.slice(0, 6).map((service, index) => {
              const Icon = serviceIcons[index % serviceIcons.length];
              return (
                <article
                  key={service.id}
                  className="flex items-start gap-4 py-5 sm:items-center"
                >
                  <Icon
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-text-muted sm:mt-0"
                    size={18}
                    strokeWidth={1.5}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-h4">{service.title}</h3>
                    <p className="mt-1 max-w-2xl text-small text-text-secondary">
                      {service.description}
                    </p>
                  </div>
                  {service.price && (
                    <span className="hidden shrink-0 text-small text-text-secondary sm:block">
                      {service.price}
                    </span>
                  )}
                </article>
              );
            })}
          </StaggerReveal>
        )}
      </Section>

      <Section id="about">
        <Reveal>
          {data.about === null ? (
            <Card role="alert">
              <p className="text-small text-text-secondary">About information could not be loaded.</p>
              <Button className="mt-4" variant="secondary" onClick={retry}>Retry</Button>
            </Card>
          ) : (
          <Card className="grid gap-8 p-7 sm:p-10 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <SectionHeading
                eyebrow="A little about me"
                title="Good work starts with curiosity."
              />
              <p className="mt-5 max-w-2xl text-body text-text-secondary">
                {aboutTeaser}
              </p>
            </div>
            <Button as={Link} to="/abouts" variant="secondary">
              More about me
              <ArrowUpRight aria-hidden="true" size={16} />
            </Button>
          </Card>
          )}
        </Reveal>
      </Section>

      <Section id="contact" className="pt-0">
        <Reveal>
          <div className="relative overflow-hidden rounded-card border border-border-subtle bg-background-raised p-8 text-center shadow-top sm:p-12">
            <div
              aria-hidden="true"
              className="accent-glow-bottom pointer-events-none absolute inset-0"
            />
            <div className="relative">
              <p className="text-caption text-text-secondary">Have something in mind?</p>
              <h2 className="mx-auto mt-4 max-w-2xl text-h2">
                Let’s make it real.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-small text-text-secondary">
                Tell me a little about what you’re building.
              </p>
              <Button as={Link} to="/contact" size="lg" className="mt-7">
                Get in touch
                <ArrowRight aria-hidden="true" size={16} />
              </Button>
            </div>
          </div>
        </Reveal>
      </Section>
    </div>
  );
}

export default Home;
