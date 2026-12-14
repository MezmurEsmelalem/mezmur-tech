import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, X } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import Reveal from "../components/Reveal";
import StaggerReveal from "../components/StaggerReveal";
import {
  Badge,
  Button,
  Card,
  Section,
  SectionHeading,
  Skeleton,
} from "../components/ui";
import useApiResource from "../hooks/useApiResource";

function FilterGroup({ label, options, selected, onSelect }) {
  return (
    <div role="group" className="flex flex-wrap items-center gap-2" aria-label={`${label} filters`}>
      <span className="mr-1 text-caption text-text-secondary">{label}</span>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={selected === option}
          onClick={() => onSelect(option)}
          className="rounded-pill focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Badge
            variant={selected === option ? "accent" : "neutral"}
            className="transition-opacity"
          >
            {option}
          </Badge>
        </button>
      ))}
    </div>
  );
}

function ProjectImage({ project, index = 0, className = "" }) {
  const image = Array.isArray(project.images) ? project.images[index] : null;

  return image ? (
    <img
      src={image}
      alt={`${project.name} project preview${project.images.length > 1 ? ` ${index + 1}` : ""}`}
      loading="lazy"
      className={`h-full w-full object-cover ${className}`}
    />
  ) : (
    <div
      role="img"
      aria-label={`${project.name} has no project image`}
      className={`grid h-full w-full place-items-center bg-background-raised text-small text-text-secondary ${className}`}
    >
      No image available
    </div>
  );
}

function ProjectDialog({ projects, activeIndex, setActiveIndex, onClose }) {
  const dialogRef = useRef(null);
  const activeIndexRef = useRef(activeIndex);
  const projectCountRef = useRef(projects.length);
  const project = projects[activeIndex];
  const [gallerySelection, setGallerySelection] = useState({
    projectId: project.id,
    index: 0,
  });
  const imageIndex =
    gallerySelection.projectId === project.id ? gallerySelection.index : 0;
  const images = Array.isArray(project.images) ? project.images : [];

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    projectCountRef.current = projects.length;
  }, [activeIndex, projects.length]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector("button")?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "ArrowLeft" && activeIndexRef.current > 0) {
        setActiveIndex(activeIndexRef.current - 1);
      }
      if (
        event.key === "ArrowRight" &&
        activeIndexRef.current < projectCountRef.current - 1
      ) {
        setActiveIndex(activeIndexRef.current + 1);
      }
      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [onClose, setActiveIndex]);

  const changeImage = (direction) => {
    if (!images.length) return;
    setGallerySelection({
      projectId: project.id,
      index: (imageIndex + direction + images.length) % images.length,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-background-base/90 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        className="my-auto w-full max-w-4xl rounded-card border border-border-subtle bg-surface-card p-5 shadow-top sm:p-8"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-caption text-text-secondary">
              {project.type || "Project"}
              {project.status ? ` · ${project.status}` : ""}
            </p>
            <h2 id="project-dialog-title" className="mt-2 text-h3">
              {project.name}
            </h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close project details"
          >
            <X aria-hidden="true" size={20} />
          </Button>
        </div>

        <div className="relative aspect-[16/10] overflow-hidden rounded-card border border-border-subtle bg-background-raised">
          {images.length ? (
            <ProjectImage project={project} index={imageIndex} />
          ) : (
            <ProjectImage project={project} />
          )}
          {images.length > 1 && (
            <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => changeImage(-1)}
                aria-label="Previous project image"
              >
                <ArrowLeft aria-hidden="true" size={17} />
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => changeImage(1)}
                aria-label="Next project image"
              >
                <ArrowRight aria-hidden="true" size={17} />
              </Button>
            </div>
          )}
        </div>
        {images.length > 1 && (
          <p className="mt-2 text-right text-caption text-text-secondary" aria-live="polite">
            Image {imageIndex + 1} of {images.length}
          </p>
        )}

        <p className="mt-6 whitespace-pre-line text-body text-text-secondary">
          {project.description || "No description provided."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {project.github_link && (
            <Button as="a" href={project.github_link} target="_blank" rel="noopener noreferrer" variant="secondary">
              <FaGithub aria-hidden="true" size={16} />
              Source
            </Button>
          )}
          {project.demo_link && (
            <Button as="a" href={project.demo_link} target="_blank" rel="noopener noreferrer" variant="secondary">
              <ExternalLink aria-hidden="true" size={16} />
              Live project
            </Button>
          )}
        </div>

        <div className="mt-8 flex justify-between border-t border-border-subtle pt-5">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setActiveIndex(activeIndex - 1)}
            disabled={activeIndex === 0}
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Previous
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setActiveIndex(activeIndex + 1)}
            disabled={activeIndex === projects.length - 1}
          >
            Next
            <ArrowRight aria-hidden="true" size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}

function Projects() {
  const { data: projects, loading, error, retry } = useApiResource("/api/projects");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activeProjectId, setActiveProjectId] = useState(null);
  const types = useMemo(
    () => ["All", ...new Set((projects ?? []).map((project) => project.type).filter(Boolean))],
    [projects],
  );
  const statuses = useMemo(
    () => ["All", ...new Set((projects ?? []).map((project) => project.status).filter(Boolean))],
    [projects],
  );
  const filteredProjects = useMemo(
    () =>
      (projects ?? []).filter(
        (project) =>
          (typeFilter === "All" || project.type === typeFilter) &&
          (statusFilter === "All" || project.status === statusFilter),
      ),
    [projects, statusFilter, typeFilter],
  );
  const activeIndex = filteredProjects.findIndex((project) => project.id === activeProjectId);
  const activeProject = activeIndex >= 0 ? activeIndex : 0;
  const closeDialog = useCallback(() => setActiveProjectId(null), []);
  const chooseProject = useCallback(
    (index) => setActiveProjectId(filteredProjects[index]?.id ?? null),
    [filteredProjects],
  );

  return (
    <>
      <Section className="pt-[clamp(6rem,10vw,9rem)]">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="Selected work"
            title="Projects"
            description="A selection of projects and experiments, with their details and links."
          />
        </Reveal>

        {loading ? (
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <Card key={item} className={item === 0 ? "md:col-span-2" : ""}>
                <Skeleton className="aspect-[16/10] w-full rounded-card" />
                <Skeleton className="mt-5 h-5 w-1/3" />
                <Skeleton className="mt-3 h-4 w-2/3" />
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card className="mt-10" role="alert">
            <p className="text-body text-text-secondary">Projects could not be loaded.</p>
            <Button className="mt-4" onClick={retry}>Retry</Button>
          </Card>
        ) : projects.length === 0 ? (
          <Card className="mt-10 text-small text-text-secondary">No projects have been added yet.</Card>
        ) : (
          <>
            <div className="mt-8 space-y-4">
              <FilterGroup label="Type" options={types} selected={typeFilter} onSelect={setTypeFilter} />
              <FilterGroup label="Status" options={statuses} selected={statusFilter} onSelect={setStatusFilter} />
            </div>

            {filteredProjects.length === 0 ? (
              <Card className="mt-8 text-small text-text-secondary">No projects match these filters.</Card>
            ) : (
              <StaggerReveal className="mt-8 grid gap-5 md:grid-cols-2" step={60}>
                {filteredProjects.map((project, index) => (
                  <Card
                    key={project.id}
                    as="button"
                    type="button"
                    interactive
                    onClick={() => setActiveProjectId(project.id)}
                    aria-label={`View details for ${project.name}`}
                    className={`spotlight-card relative overflow-hidden p-3 text-left ${index === 0 ? "md:col-span-2" : ""}`}
                  >
                    <div className="aspect-[16/10] overflow-hidden rounded-card bg-background-raised">
                      <ProjectImage project={project} />
                    </div>
                    <div className="flex flex-wrap items-start justify-between gap-3 px-2 pb-2 pt-5">
                      <div>
                        <h2 className="text-h4 text-text-primary">{project.name}</h2>
                        <p className="mt-2 text-small text-text-secondary">
                          {[project.type, project.status].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <ArrowRight aria-hidden="true" size={18} className="text-text-secondary" />
                    </div>
                  </Card>
                ))}
              </StaggerReveal>
            )}
          </>
        )}
      </Section>
      {activeIndex >= 0 && (
        <ProjectDialog
          projects={filteredProjects}
          activeIndex={activeProject}
          setActiveIndex={chooseProject}
          onClose={closeDialog}
        />
      )}
    </>
  );
}

export default Projects;
