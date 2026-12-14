import { Link } from "react-router-dom";
import { Button, Section } from "../components/ui";

function NotFound() {
  return (
    <Section className="flex min-h-[65svh] items-center justify-center pt-[clamp(6rem,10vw,9rem)]">
      <div className="text-center">
        <h1 className="mt-3 text-display">404</h1>
        <p className="mt-4 text-body text-text-secondary">
          The page you’re looking for doesn’t exist.
        </p>
        <Button as={Link} to="/" className="mt-7">Go home</Button>
      </div>
    </Section>
  );
}

export default NotFound;
