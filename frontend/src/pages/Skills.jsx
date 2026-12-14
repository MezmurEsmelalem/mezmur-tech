import { useMemo, useState } from "react";
import { Check, Code2 } from "lucide-react";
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

function SkillCard({ category, skills }) {
  return (
    <Card as="article" interactive className="h-full">
      <div className="flex items-start gap-3">
        <Code2 aria-hidden="true" size={18} className="mt-1 shrink-0 text-text-secondary" />
        <div>
          <h2 className="text-h4">{category}</h2>
          <p className="mt-1 text-caption text-text-secondary">
            {skills.length} {skills.length === 1 ? "skill" : "skills"}
          </p>
        </div>
      </div>
      <div className="mt-6 space-y-5">
        {skills.map((skill) => {
          const level = Number(skill.level);
          const hasLevel =
            skill.level !== null &&
            skill.level !== undefined &&
            skill.level !== "" &&
            Number.isFinite(level);
          const progress = hasLevel ? Math.min(100, Math.max(0, level)) : 0;

          return (
            <div key={skill.id}>
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-small font-medium text-text-primary">{skill.name}</h3>
                {hasLevel && (
                  <span className="text-caption tabular-nums text-text-secondary">
                    {progress}%
                  </span>
                )}
              </div>
              {hasLevel ? (
                <div
                  role="progressbar"
                  aria-label={`${skill.name} proficiency`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                  className="mt-2 h-1 overflow-hidden rounded-pill bg-background-raised"
                >
                  <div className="h-full rounded-pill bg-accent" style={{ width: `${progress}%` }} />
                </div>
              ) : skill.description ? (
                <ul className="mt-2 space-y-1">
                  {skill.description.split("\n").filter(Boolean).map((line, index) => (
                    <li key={`${skill.id}-${index}`} className="flex gap-2 text-small text-text-secondary">
                      <Check aria-hidden="true" size={14} className="mt-1 shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function Skills() {
  const { data: skills, loading, error, retry } = useApiResource("/api/skills");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = useMemo(
    () => [
      ...new Set(
        (skills ?? []).map((skill) => skill.type?.trim() || "Uncategorized"),
      ),
    ],
    [skills],
  );
  const groupedSkills = useMemo(() => {
    const groups = new Map();
    (skills ?? []).forEach((skill) => {
      const category = skill.type?.trim() || "Uncategorized";
      groups.set(category, [...(groups.get(category) ?? []), skill]);
    });
    return [...groups];
  }, [skills]);
  const visibleGroups =
    selectedCategory === "All"
      ? groupedSkills
      : groupedSkills.filter(([category]) => category === selectedCategory);

  return (
    <Section className="pt-[clamp(6rem,10vw,9rem)]">
      <Reveal>
        <SectionHeading
          as="h1"
          eyebrow="Capabilities"
          title="Skills"
          description="Technologies and disciplines represented in the current portfolio."
        />
      </Reveal>

      {loading ? (
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Card key={item}>
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="mt-6 h-4 w-2/3" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-3 h-4 w-5/6" />
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card className="mt-10" role="alert">
          <p className="text-body text-text-secondary">Skills could not be loaded.</p>
          <Button className="mt-4" onClick={retry}>Retry</Button>
        </Card>
      ) : skills.length === 0 ? (
        <Card className="mt-10 text-small text-text-secondary">No skills have been added yet.</Card>
      ) : (
        <>
          <div role="group" className="mt-8 flex flex-wrap gap-2" aria-label="Skill categories">
            {["All", ...categories].map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className="rounded-pill focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Badge variant={selectedCategory === category ? "accent" : "neutral"}>
                  {category}
                </Badge>
              </button>
            ))}
          </div>
          <StaggerReveal className="mt-5 grid items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleGroups.map(([category, items]) => (
              <SkillCard key={category} category={category} skills={items} />
            ))}
          </StaggerReveal>
        </>
      )}
    </Section>
  );
}

export default Skills;
