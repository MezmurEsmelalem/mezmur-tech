import { SectionHeading } from "./ui";

export default function AdminPageHeading({ title, description }) {
  return (
    <SectionHeading
      as="h1"
      eyebrow="Portfolio management"
      title={title}
      description={description}
      className="mb-7"
    />
  );
}
