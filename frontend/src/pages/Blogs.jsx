import { ArrowUpRight } from "lucide-react";
import Reveal from "../components/Reveal";
import { Button, Card, Section, SectionHeading, Skeleton } from "../components/ui";
import useApiResource from "../hooks/useApiResource";

const API_URL = import.meta.env.VITE_API_URL;

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : new Intl.DateTimeFormat(undefined, { year: "numeric", month: "long", day: "numeric" }).format(date);
}

function Blogs() {
  const { data: blogs, loading, error, retry } = useApiResource("/api/blogs");

  return (
    <Section className="pt-[clamp(6rem,10vw,9rem)]">
      <Reveal>
        <SectionHeading
          as="h1"
          eyebrow="Writing"
          title="Notes and ideas"
          description="Published writing from the topics and projects I care about."
        />
      </Reveal>

      {loading ? (
        <div className="mt-10 space-y-4">
          {[0, 1, 2].map((item) => (
            <Card key={item} className="grid gap-5 sm:grid-cols-[12rem_1fr]">
              <Skeleton className="aspect-[16/10] w-full rounded-card" />
              <div>
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-4 h-6 w-2/3" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-5/6" />
              </div>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card className="mt-10" role="alert">
          <p className="text-body text-text-secondary">Writing could not be loaded.</p>
          <Button className="mt-4" onClick={retry}>Retry</Button>
        </Card>
      ) : blogs.length === 0 ? (
        <Card className="mt-10 text-small text-text-secondary">
          No published posts yet. Please check back later.
        </Card>
      ) : (
        <div className="mt-10 divide-y divide-border-subtle border-y border-border-subtle">
          {blogs.map((blog, index) => {
            const date = formatDate(blog.created_at);
            const imageUrl = blog.image
              ? `${API_URL}/storage/${blog.image}`
              : null;

            return (
              <Reveal key={blog.id} delay={index * 45}>
                <article className="group grid gap-5 py-6 sm:grid-cols-[12rem_1fr] sm:items-center">
                  {imageUrl ? (
                    <div className="aspect-[16/10] overflow-hidden rounded-card border border-border-subtle bg-background-raised">
                      <img
                        src={imageUrl}
                        alt={blog.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="min-w-0">
                    {date && <p className="text-caption text-text-secondary">{date}</p>}
                    <h2 className="mt-2 text-h3">{blog.title}</h2>
                    {blog.excerpt && (
                      <p className="mt-3 max-w-3xl text-small text-text-secondary">
                        {blog.excerpt}
                      </p>
                    )}
                    <span className="mt-4 inline-flex text-text-secondary transition-opacity group-hover:text-accent-hover">
                      <ArrowUpRight aria-hidden="true" size={16} />
                    </span>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}
    </Section>
  );
}

export default Blogs;
