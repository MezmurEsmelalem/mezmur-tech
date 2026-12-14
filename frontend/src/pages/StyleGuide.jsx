import { Link } from "react-router-dom";
import {
  Badge,
  Button,
  Card,
  Container,
  Input,
  Label,
  Section,
  SectionHeading,
  Skeleton,
  Textarea,
} from "../components/ui";

const colors = [
  { name: "Background / base", value: "#08090a", className: "bg-background-base" },
  { name: "Background / raised", value: "#0d0e10", className: "bg-background-raised" },
  { name: "Surface / card", value: "#141516", className: "bg-surface-card" },
  { name: "Border / subtle", value: "rgba(255,255,255,0.08)", className: "bg-border-subtle" },
  { name: "Border / strong", value: "rgba(255,255,255,0.14)", className: "bg-border-strong" },
  { name: "Text / primary", value: "#f7f8f8", className: "bg-text-primary" },
  { name: "Text / secondary", value: "#8a8f98", className: "bg-text-secondary" },
  { name: "Text / muted", value: "#62666d", className: "bg-text-muted" },
  { name: "Accent", value: "#5e6ad2", className: "bg-accent" },
  { name: "Accent / hover", value: "#7a85e0", className: "bg-accent-hover" },
  { name: "Accent / soft", value: "12% tint", className: "bg-accent-soft" },
];

const typeSamples = [
  ["Display", "text-display"],
  ["Heading 1", "text-h1"],
  ["Heading 2", "text-h2"],
  ["Heading 3", "text-h3"],
  ["Heading 4", "text-h4"],
  ["Body", "text-body"],
  ["Small", "text-small"],
  ["Caption", "text-caption"],
];

/** TODO: Temporary design-system review page; remove before launch. */
export default function StyleGuide() {
  return (
    <div className="text-text-primary">
      <Section className="pb-section-sm">
        <div className="mb-12 rounded-control border border-border-subtle bg-background-raised p-4 text-small text-text-secondary">
          TODO: Temporary style guide for design-system review. Remove before launch.
        </div>
        <SectionHeading
          as="h1"
          eyebrow="Foundation"
          title="Design system"
          description="A dark, restrained foundation of reusable tokens and accessible UI primitives."
        />
      </Section>

      <Section className="pt-0">
        <SectionHeading
          as="h2"
          eyebrow="01 / Palette"
          title="Color tokens"
          description="Semantic tokens keep page styling consistent and make the palette straightforward to evolve."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {colors.map((color) => (
            <Card key={color.name} className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className={`h-12 w-12 shrink-0 rounded-sm border border-border-strong ${color.className}`}
              />
              <div>
                <p className="text-small font-medium">{color.name}</p>
                <p className="text-caption text-text-muted">{color.value}</p>
              </div>
            </Card>
          ))}
        </div>
        <Card className="mt-6">
          <h3 className="text-h4">Contrast checks</h3>
          <p className="mt-3 text-small text-text-secondary">
            Accent #5e6ad2 on base #08090a: 4.24:1; hover #7a85e0 on base:
            5.94:1. The default accent is not used as text because it falls
            below WCAG AA (4.5:1). It is reserved for borders, focus states,
            active indicators, and low-opacity glows.
          </p>
          <p className="mt-2 text-small text-text-secondary">
            White-on-accent button text is not used: #f7f8f8 on #5e6ad2 is
            4.42:1. The primary action uses white text on black instead.
          </p>
          <p className="mt-2 text-small text-text-secondary">
            Secondary text #8a8f98 on base is 6.13:1. Muted #62666d is 3.45:1
            and does not meet AA for normal text; keep it to nonessential metadata.
          </p>
        </Card>
      </Section>

      <Section>
        <SectionHeading
          as="h2"
          eyebrow="02 / Type"
          title="Typography scale"
          description="Inter Variable is self-hosted with font-display: swap and used throughout."
        />
        <div className="mt-8 space-y-5">
          {typeSamples.map(([name, className]) => (
            <Card key={name} className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <span className="text-caption text-text-muted">{name}</span>
              <p className={className}>
                The quick brown fox jumps over the lazy dog.
              </p>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          as="h2"
          eyebrow="03 / Actions"
          title="Buttons"
          description="Button also supports router links and anchors directly, without nesting interactive elements."
        />
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <Card className="flex flex-wrap items-center gap-3">
            <Badge variant="neutral">Primary</Badge>
            <Button>Primary</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
          </Card>
          <Card className="flex flex-wrap items-center gap-3">
            <Badge variant="neutral">Secondary</Badge>
            <Button variant="secondary">Secondary</Button>
            <Button variant="secondary" disabled>Disabled</Button>
            <Button variant="secondary" loading>Loading</Button>
          </Card>
          <Card className="flex flex-wrap items-center gap-3">
            <Badge variant="neutral">Ghost / Link</Badge>
            <Button variant="ghost">Ghost</Button>
            <Button as={Link} to="/projects" variant="secondary">Router Link</Button>
            <Button as="a" href="#forms" variant="ghost">Anchor</Button>
          </Card>
        </div>
      </Section>

      <Section>
        <SectionHeading
          as="h2"
          eyebrow="04 / Surfaces"
          title="Cards and badges"
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="text-h4">Default card</h3>
            <p className="mt-2 text-small text-text-secondary">
              A quiet surface with a subtle border and soft shadow.
            </p>
          </Card>
          <Card interactive tabIndex={0}>
            <h3 className="text-h4">Interactive card</h3>
            <p className="mt-2 text-small text-text-secondary">
              Hover or focus to see a small lift and a stronger border, without scaling.
            </p>
          </Card>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Badge>Neutral</Badge>
          <Badge variant="accent">Accent</Badge>
        </div>
      </Section>

      <Section id="forms">
        <SectionHeading
          as="h2"
          eyebrow="05 / Fields"
          title="Form controls"
          description="Visible labels use matching control IDs; helper and error copy are connected with aria-describedby."
        />
        <Card className="mt-8 max-w-2xl space-y-6">
          <div>
            <Label htmlFor="guide-email" required>Email</Label>
            <Input
              id="guide-email"
              type="email"
              placeholder="name@example.com"
              helperText="A helper message associated with this field."
            />
          </div>
          <div>
            <Label htmlFor="guide-error">Field with an error</Label>
            <Input
              id="guide-error"
              value="not-an-email"
              readOnly
              error="Enter a valid email address."
            />
          </div>
          <div>
            <Label htmlFor="guide-message">Message</Label>
            <Textarea
              id="guide-message"
              rows={4}
              placeholder="Write a short message..."
              helperText="Textarea supports helper and error content too."
            />
          </div>
          <div>
            <Label htmlFor="guide-message-error">Textarea error state</Label>
            <Textarea
              id="guide-message-error"
              rows={3}
              value=""
              readOnly
              error="This field is required."
            />
          </div>
        </Card>
      </Section>

      <Section>
        <SectionHeading
          as="h2"
          eyebrow="06 / Loading"
          title="Skeleton"
          description="One shared placeholder can be shaped with layout utilities."
        />
        <Card className="mt-8 space-y-4">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-32 w-full rounded-md" />
        </Card>
      </Section>

      <Container className="pb-section">
        <p className="text-caption text-text-muted">
          Review focus states with Tab and Shift+Tab. Respect for reduced motion is enabled globally.
        </p>
      </Container>
    </div>
  );
}
