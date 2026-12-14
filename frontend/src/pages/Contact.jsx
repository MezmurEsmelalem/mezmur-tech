import { useState } from "react";
import { FaGithub, FaLinkedin, FaTelegramPlane } from "react-icons/fa";
import api from "../api/axios";
import Reveal from "../components/Reveal";
import {
  Button,
  Card,
  Input,
  Label,
  Section,
  SectionHeading,
  Skeleton,
  Textarea,
} from "../components/ui";
import useApiResource from "../hooks/useApiResource";

const initialForm = { name: "", email: "", title: "", message: "" };

function ContactDetails({ about, loading, error, retry }) {
  if (loading) {
    return (
      <Card className="space-y-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </Card>
    );
  }

  if (error) {
    return (
      <Card role="alert">
        <p className="text-small text-text-secondary">Contact details could not be loaded.</p>
        <Button className="mt-4" variant="secondary" onClick={retry}>Retry</Button>
      </Card>
    );
  }

  return (
    <Card interactive className="space-y-5">
      {about?.email && (
        <div>
          <p className="text-caption text-text-secondary">Email</p>
          <a href={`mailto:${about.email}`} className="mt-1 break-all text-body text-text-primary hover:text-text-secondary">
            {about.email}
          </a>
        </div>
      )}
      {about?.phone && (
        <div>
          <p className="text-caption text-text-secondary">Phone</p>
          <a href={`tel:${about.phone}`} className="mt-1 block text-body text-text-primary hover:text-text-secondary">
            {about.phone}
          </a>
        </div>
      )}
      {about?.location && (
        <div>
          <p className="text-caption text-text-secondary">Location</p>
          <p className="mt-1 text-body text-text-primary">{about.location}</p>
        </div>
      )}
      {!about?.email && !about?.phone && !about?.location && (
        <p className="text-small text-text-secondary">Contact details have not been added.</p>
      )}
      <div className="flex flex-wrap gap-4 border-t border-border-subtle pt-5">
        <a
          href="https://github.com/MezmurEsmelalem"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          className="text-text-secondary hover:text-text-primary"
        >
          <FaGithub aria-hidden="true" size={18} />
        </a>
        <a
          href="https://www.linkedin.com/in/mezmur-esmelalem-231860416"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          className="text-text-secondary hover:text-text-primary"
        >
          <FaLinkedin aria-hidden="true" size={18} />
        </a>
        <a
          href="https://t.me/mezmur_tech"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Telegram"
          className="text-text-secondary hover:text-text-primary"
        >
          <FaTelegramPlane aria-hidden="true" size={18} />
        </a>
      </div>
    </Card>
  );
}

function Contact() {
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [messageError, setMessageError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [retryAllowed, setRetryAllowed] = useState(false);
  const { data: aboutData, loading: aboutLoading, error: aboutError, retry } =
    useApiResource("/api/abouts");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setMessageError("");
    setSuccess("");
    setRetryAllowed(false);
  };

  const sendMessage = async () => {
    setLoading(true);
    setSuccess("");
    setMessageError("");
    setFieldErrors({});
    setRetryAllowed(false);

    try {
      const response = await api.post("/api/messages", formData);
      setSuccess(response.data?.message || "Your message has been sent.");
      setFormData(initialForm);
    } catch (error) {
      if (error.response?.status === 429) {
        setMessageError("You’ve sent several messages recently. Please wait a minute and try again.");
      } else {
        const validationErrors = error.response?.data?.errors;
        if (validationErrors && typeof validationErrors === "object") {
          setFieldErrors(
            Object.fromEntries(
              Object.entries(validationErrors).map(([field, messages]) => [
                field,
                Array.isArray(messages) ? messages[0] : String(messages),
              ]),
            ),
          );
        } else {
          setRetryAllowed(true);
        }
        setMessageError(
          error.response?.data?.message ||
            "Your message could not be sent. Please check the fields and try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  return (
    <Section className="pt-[clamp(6rem,10vw,9rem)]">
      <Reveal>
        <SectionHeading
          as="h1"
          eyebrow="Get in touch"
          title="Let’s talk."
          description="Share a little about what you’re building or what you need."
        />
      </Reveal>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <div>
            <h2 className="mb-4 text-h4">Contact details</h2>
            <ContactDetails
              about={aboutData?.[0]}
              loading={aboutLoading}
              error={aboutError}
              retry={retry}
            />
          </div>
        </Reveal>

        <Reveal delay={90}>
          <Card interactive>
            <h2 className="text-h4">Send a message</h2>
            {success && (
              <p role="status" aria-live="polite" className="mt-4 rounded-control border border-border-subtle bg-background-raised p-3 text-small text-text-secondary">
                {success}
              </p>
            )}
            {messageError && (
              <div role="alert" className="mt-4 rounded-control border border-border-strong bg-background-raised p-3">
                <p className="text-small text-text-secondary">{messageError}</p>
                {retryAllowed && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="mt-2"
                    onClick={sendMessage}
                  >
                    Retry
                  </Button>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <Label htmlFor="contact-name" required>Name</Label>
                <Input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  error={fieldErrors.name}
                />
              </div>
              <div>
                <Label htmlFor="contact-email" required>Email</Label>
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  error={fieldErrors.email}
                />
              </div>
              <div>
                <Label htmlFor="contact-title" required>Subject</Label>
                <Input
                  id="contact-title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  error={fieldErrors.title}
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="contact-message" required>Message</Label>
                  <span
                    className={`mb-2 text-caption tabular-nums ${formData.message.length > 5000 ? "text-text-primary" : "text-text-secondary"}`}
                    aria-live="polite"
                  >
                    {formData.message.length} / 5,000
                  </span>
                </div>
                <Textarea
                  id="contact-message"
                  name="message"
                  rows={7}
                  maxLength={5000}
                  value={formData.message}
                  onChange={handleChange}
                  required
                  error={fieldErrors.message}
                />
              </div>
              <Button type="submit" size="lg" loading={loading} disabled={loading}>
                {loading ? "Sending" : "Send message"}
              </Button>
            </form>
          </Card>
        </Reveal>
      </div>
    </Section>
  );
}

export default Contact;
