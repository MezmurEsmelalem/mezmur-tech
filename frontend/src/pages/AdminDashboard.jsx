import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, BriefcaseBusiness, Code2, Wrench } from "lucide-react";
import api from "../api/axios";
import echo from "../echo";
import { AdminLoading } from "../components/AdminLoading";
import StaggerReveal from "../components/StaggerReveal";
import { Badge, Button, Card, SectionHeading, Skeleton } from "../components/ui";

const resourcePaths = {
  projects: "/api/projects",
  skills: "/api/skills",
  services: "/api/services",
  blogs: "/api/admin/blogs",
  messages: "/api/messages",
};

function useAdminOverview() {
  const [resources, setResources] = useState({
    projects: { data: undefined, error: false },
    skills: { data: undefined, error: false },
    services: { data: undefined, error: false },
    blogs: { data: undefined, error: false },
    messages: { data: undefined, error: false },
  });
  const loadResources = useCallback(async (keys) => {
    const results = await Promise.allSettled(
      keys.map((key) => api.get(resourcePaths[key])),
    );
    setResources((current) => {
      const next = { ...current };
      results.forEach((result, index) => {
        const key = keys[index];
        next[key] =
          result.status === "fulfilled"
            ? {
                data: Array.isArray(result.value.data) ? result.value.data : [],
                error: false,
              }
            : { data: undefined, error: true };
      });
      return next;
    });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadResources(Object.keys(resourcePaths));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadResources]);

  useEffect(() => {
    const channel = echo.private("admin.messages");
    const handleNewMessage = (event) => {
      if (!event.message) return;
      setResources((current) => ({
        ...current,
        messages: {
          data: [
            event.message,
            ...(current.messages.data ?? []).filter(
              (message) => message.id !== event.message.id,
            ),
          ],
          error: false,
        },
      }));
    };
    channel.listen(".new-message", handleNewMessage);
    return () => channel.stopListening(".new-message", handleNewMessage);
  }, []);

  const retry = (key) => {
    setResources((current) => ({
      ...current,
      [key]: { data: undefined, error: false },
    }));
    loadResources([key]);
  };

  return { resources, retry };
}

function AnalyticsCard({ title, description, resource, retry, children, className = "" }) {
  return (
    <Card as="article" interactive className={`min-w-0 ${className}`}>
      <p className="text-caption text-text-secondary">{title}</p>
      {resource?.data === undefined && !resource?.error ? (
        <div aria-busy="true" className="mt-5 space-y-3">
          <Skeleton className="h-8 w-1/3 motion-safe:animate-pulse" />
          <Skeleton className="h-4 w-2/3 motion-safe:animate-pulse" />
        </div>
      ) : resource?.error ? (
        <div role="alert" className="mt-4">
          <p className="text-small text-text-secondary">This data could not be loaded.</p>
          <Button size="sm" variant="secondary" className="mt-3" onClick={retry}>Retry</Button>
        </div>
      ) : (
        children
      )}
      {description && <p className="mt-4 text-small text-text-secondary">{description}</p>}
    </Card>
  );
}

function CountUp({ value }) {
  const [count, setCount] = useState(0);
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return undefined;

    let frame = 0;
    let started = false;
    const animate = () => {
      if (started) return;
      started = true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || value === 0) {
        setCount(value);
        return;
      }

      const start = performance.now();
      const duration = 900;
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        setCount(Math.round(value * progress));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) {
      animate();
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        animate();
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return <span ref={elementRef} className="tabular-nums">{count}</span>;
}

function BarChart({ messages }) {
  const days = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: 14 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (13 - index));
      const key = date.toISOString().slice(0, 10);
      const count = messages.filter((message) => {
        const created = message.created_at;
        return created && new Date(created).toISOString().slice(0, 10) === key;
      }).length;
      return { key, count, label: date.toLocaleDateString(undefined, { month: "short", day: "numeric" }) };
    });
  }, [messages]);
  const max = Math.max(1, ...days.map(({ count }) => count));
  const width = 560;
  const height = 150;
  const slot = width / days.length;
  const accessibleSummary = days.map(({ label, count }) => `${label}: ${count}`).join("; ");

  if (!messages.length) {
    return <p className="mt-6 text-small text-text-secondary">No messages to chart yet.</p>;
  }

  return (
    <>
      <svg
        role="img"
        aria-label={`Messages per day over the last 14 days. ${accessibleSummary}`}
        viewBox={`0 0 ${width} ${height}`}
        className="mt-5 h-40 w-full overflow-visible"
      >
        {days.map(({ key, count }, index) => {
          const barHeight = count ? Math.max(3, (count / max) * 112) : 1;
          return (
            <g key={key}>
              <rect
                x={index * slot + 5}
                y={height - 20 - barHeight}
                width={Math.max(4, slot - 10)}
                height={barHeight}
                rx="3"
                fill="var(--color-accent)"
                fillOpacity={count ? 0.9 : 0.18}
              />
            </g>
          );
        })}
        <line x1="0" x2={width} y1={height - 19} y2={height - 19} stroke="var(--color-border-strong)" />
      </svg>
      <p className="sr-only">{accessibleSummary}</p>
      <div className="mt-2 flex justify-between text-caption text-text-secondary">
        <span>{days[0].label}</span>
        <span>{days.at(-1).label}</span>
      </div>
    </>
  );
}

function Breakdown({ title, entries, emptyLabel }) {
  const total = entries.reduce((sum, item) => sum + item.count, 0);
  if (!total) return <p className="mt-5 text-small text-text-secondary">{emptyLabel}</p>;
  const opacities = [1, 0.72, 0.48, 0.28, 0.17];

  return (
    <div className="mt-5">
      <div className="flex h-2 overflow-hidden rounded-pill bg-background-raised" role="img" aria-label={`${title}: ${entries.map(({ label, count }) => `${label} ${count}`).join(", ")}`}>
        {entries.map(({ label, count }, index) => (
          <span
            key={label}
            style={{
              width: `${(count / total) * 100}%`,
              backgroundColor: `color-mix(in srgb, var(--color-accent) ${Math.round(opacities[index % opacities.length] * 100)}%, var(--color-text-secondary))`,
            }}
          />
        ))}
      </div>
      <ul className="mt-4 space-y-2">
        {entries.map(({ label, count }, index) => (
          <li key={label} className="flex items-center justify-between gap-3 text-small">
            <span className="flex min-w-0 items-center gap-2 text-text-secondary">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-pill"
                style={{
                  backgroundColor: `color-mix(in srgb, var(--color-accent) ${Math.round(opacities[index % opacities.length] * 100)}%, var(--color-text-secondary))`,
                }}
              />
              <span className="truncate">{label}</span>
            </span>
            <span className="tabular-nums text-text-primary">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RecentActivity({ messages, projects, retryMessages, retryProjects }) {
  const latestMessages = [...messages].sort(
    (a, b) => new Date(b.created_at ?? 0) - new Date(a.created_at ?? 0),
  ).slice(0, 5);
  const latestProjects = [...projects].sort(
    (a, b) => new Date(b.updated_at ?? b.created_at ?? 0) - new Date(a.updated_at ?? a.created_at ?? 0),
  ).slice(0, 4);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <AnalyticsCard
        title="Recent messages"
        description="Latest contact messages."
        resource={null}
        retry={retryMessages}
      >
        {latestMessages.length ? (
          <ul className="mt-4 divide-y divide-border-subtle">
            {latestMessages.map((message) => (
              <li key={message.id} className="flex min-w-0 items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-small text-text-primary">{message.title}</p>
                  <p className="truncate text-caption text-text-secondary">{message.name}</p>
                </div>
                <Badge variant={message.status === "Unread" ? "accent" : "neutral"}>{message.status}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 text-small text-text-secondary">No messages yet.</p>
        )}
      </AnalyticsCard>
      <AnalyticsCard
        title="Recently updated projects"
        description="Projects ordered by last update."
        resource={null}
        retry={retryProjects}
      >
        {latestProjects.length ? (
          <ul className="mt-4 divide-y divide-border-subtle">
            {latestProjects.map((project) => (
              <li key={project.id} className="flex min-w-0 items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-small text-text-primary">{project.name}</p>
                  <p className="truncate text-caption text-text-secondary">{project.type || "Type not set"}</p>
                </div>
                {project.status && <Badge>{project.status}</Badge>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 text-small text-text-secondary">No projects yet.</p>
        )}
      </AnalyticsCard>
    </div>
  );
}

function AdminDashboard() {
  const { resources, retry } = useAdminOverview();
  const projects = resources.projects.data ?? [];
  const skills = resources.skills.data ?? [];
  const services = resources.services.data ?? [];
  const blogs = resources.blogs.data ?? [];
  const messages = resources.messages.data ?? [];
  const unread = messages.filter((message) => message.status === "Unread").length;
  const read = messages.length - unread;
  const blogStatuses = ["Published", "Draft", "Archived"].map((status) => ({
    label: status,
    count: blogs.filter((blog) => blog.status === status).length,
  }));
  const projectTypes = [...new Set(projects.map((project) => project.type).filter(Boolean))]
    .map((type) => ({ label: type, count: projects.filter((project) => project.type === type).length }));
  const projectStatuses = [...new Set(projects.map((project) => project.status).filter(Boolean))]
    .map((status) => ({ label: status, count: projects.filter((project) => project.status === status).length }));
  const skillCategories = [...new Set(skills.map((skill) => skill.type).filter(Boolean))]
    .map((type) => ({ label: type, count: skills.filter((skill) => skill.type === type).length }))
    .sort((a, b) => b.count - a.count);
  const maxSkillCount = Math.max(1, ...skillCategories.map(({ count }) => count));

  useEffect(() => {
    document.title = "Overview | Admin | Mezmur Tech";
  }, []);

  const totalLoading = Object.values(resources).some(
    ({ data, error }) => data === undefined && !error,
  );

  return (
    <div className="admin-content mx-auto max-w-7xl">
      <div className="mb-7">
        <SectionHeading
          as="h1"
          eyebrow="Admin overview"
          title="Overview"
          description="A live snapshot of your portfolio content and incoming messages."
        />
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <Button as={Link} to="/admin/projects" variant="secondary" size="sm"><BriefcaseBusiness aria-hidden="true" size={15} />New project</Button>
        <Button as={Link} to="/admin/blogs" variant="secondary" size="sm"><BookOpen aria-hidden="true" size={15} />New blog post</Button>
        <Button as={Link} to="/admin/skills" variant="secondary" size="sm"><Code2 aria-hidden="true" size={15} />New skill</Button>
        <Button as={Link} to="/admin/services" variant="secondary" size="sm"><Wrench aria-hidden="true" size={15} />New service</Button>
      </div>

      {totalLoading && (
        <div className="mb-6">
          <AdminLoading rows={2} label="Loading overview analytics" />
        </div>
      )}

      <StaggerReveal className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          ["Projects", "projects", projects.length, "Portfolio entries."],
          ["Skills", "skills", skills.length, "Listed capabilities."],
          ["Services", "services", services.length, "Configured services."],
        ].map(([label, key, value, description]) => (
          <AnalyticsCard
            key={key}
            title={label}
            description={description}
            resource={resources[key]}
            retry={() => retry(key)}
          >
            <p className="mt-3 text-5xl font-medium tracking-tight text-text-primary"><CountUp value={value} /></p>
          </AnalyticsCard>
        ))}

        <AnalyticsCard title="Blog posts" description="Published, draft, and archived posts." resource={resources.blogs} retry={() => retry("blogs")}>
          <p className="mt-3 text-5xl font-medium tracking-tight text-text-primary"><CountUp value={blogs.length} /></p>
          <p className="mt-2 text-small text-text-secondary">
            {blogStatuses.filter((item) => item.count).length ? (
              blogStatuses.filter((item) => item.count).map(({ label, count }, index) => (
                <span key={label}>
                  {index > 0 && " · "}
                  <CountUp value={count} /> {label.toLowerCase()}
                </span>
              ))
            ) : "No posts yet."}
          </p>
        </AnalyticsCard>

        <AnalyticsCard title="Messages" description={`${unread} unread of ${messages.length} total messages.`} resource={resources.messages} retry={() => retry("messages")}>
          <p className="mt-3 flex items-baseline gap-2 text-text-primary">
            <span className="text-5xl font-medium tracking-tight"><CountUp value={messages.length} /></span>
            <span className="text-small text-text-secondary">total</span>
          </p>
          <p className="mt-2 text-small text-text-secondary"><CountUp value={unread} /> unread</p>
        </AnalyticsCard>

        <AnalyticsCard title="Messages · last 14 days" description="Daily incoming messages, by creation date." resource={resources.messages} retry={() => retry("messages")} className="sm:col-span-2">
          <BarChart messages={messages} />
        </AnalyticsCard>

        <AnalyticsCard title="Projects by type" description="Type distribution from project records." resource={resources.projects} retry={() => retry("projects")}>
          <Breakdown title="Projects by type" entries={projectTypes} emptyLabel="Project type data is not available." />
        </AnalyticsCard>

        <AnalyticsCard title="Projects by status" description="Status distribution from project records." resource={resources.projects} retry={() => retry("projects")}>
          <Breakdown title="Projects by status" entries={projectStatuses} emptyLabel="Project status data is not available." />
        </AnalyticsCard>

        <AnalyticsCard title="Blog status split" description="Status totals from all admin-visible posts." resource={resources.blogs} retry={() => retry("blogs")}>
          <Breakdown title="Blog status split" entries={blogStatuses.filter(({ count }) => count > 0)} emptyLabel="No blog posts yet." />
        </AnalyticsCard>

        <AnalyticsCard title="Skills by category" description="Skill counts grouped by their stored type." resource={resources.skills} retry={() => retry("skills")}>
          {skillCategories.length ? (
            <ul className="mt-5 space-y-4">
              {skillCategories.map(({ label, count }) => (
                <li key={label}>
                  <div className="mb-1 flex justify-between gap-3 text-small">
                    <span className="truncate text-text-secondary">{label}</span>
                    <span className="tabular-nums text-text-primary">{count}</span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-pill bg-background-raised">
                    <div className="h-full rounded-pill bg-accent" style={{ width: `${(count / maxSkillCount) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-small text-text-secondary">Skill category data is not available.</p>
          )}
        </AnalyticsCard>

        <AnalyticsCard title="Message status" description={`${unread} unread · ${read} read or replied.`} resource={resources.messages} retry={() => retry("messages")}>
          {messages.length ? (
            <>
              <div className="mt-5 flex h-2 overflow-hidden rounded-pill bg-background-raised" role="img" aria-label={`${unread} unread and ${read} read or replied messages`}>
                <span className="bg-accent" style={{ width: `${(unread / messages.length) * 100}%` }} />
                <span className="bg-text-secondary" style={{ width: `${(read / messages.length) * 100}%` }} />
              </div>
              <div className="mt-3 flex justify-between text-small text-text-secondary">
                <span>Unread {unread}</span>
                <span>Read / replied {read}</span>
              </div>
            </>
          ) : (
            <p className="mt-5 text-small text-text-secondary">No messages yet.</p>
          )}
        </AnalyticsCard>
      </StaggerReveal>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {resources.messages.error || resources.projects.error ? (
          <Card className="lg:col-span-2" role="alert">
            <p className="text-small text-text-secondary">Recent activity is unavailable.</p>
            {resources.messages.error && <Button className="mt-3 mr-2" size="sm" onClick={() => retry("messages")}>Retry messages</Button>}
            {resources.projects.error && <Button className="mt-3" size="sm" onClick={() => retry("projects")}>Retry projects</Button>}
          </Card>
        ) : resources.messages.data && resources.projects.data ? (
          <div className="lg:col-span-2">
            <RecentActivity
              messages={messages}
              projects={projects}
              retryMessages={() => retry("messages")}
              retryProjects={() => retry("projects")}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default AdminDashboard;
