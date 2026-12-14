import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

export default function ProjectCarousel({ images, projectName = "Project" }) {
  const [current, setCurrent] = useState(0);

  if (!images?.length) {
    return (
      <div className="grid h-60 place-items-center rounded-card border border-border-subtle bg-surface-card text-small text-text-secondary sm:h-72 md:h-[540px]">
        No project images
      </div>
    );
  }

  const changeImage = (offset) => {
    setCurrent((index) => (index + offset + images.length) % images.length);
  };

  return (
    <div
      className="relative flex h-60 w-full items-center justify-center overflow-hidden rounded-card border border-border-subtle bg-surface-card shadow-top sm:h-72 md:h-[540px]"
      role="group"
      aria-label={`${projectName} image gallery`}
    >
      <img
        src={images[current]}
        alt={`${projectName} project image ${current + 1} of ${images.length}`}
        className="max-h-full max-w-full object-contain"
      />
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => changeImage(-1)}
            aria-label="Previous project image"
            className="absolute left-3 grid h-10 w-10 place-items-center rounded-pill border border-border-strong bg-background-base/90 text-text-primary hover:border-accent"
          >
            <ChevronLeft aria-hidden="true" size={18} />
          </button>
          <button
            type="button"
            onClick={() => changeImage(1)}
            aria-label="Next project image"
            className="absolute right-3 grid h-10 w-10 place-items-center rounded-pill border border-border-strong bg-background-base/90 text-text-primary hover:border-accent"
          >
            <ChevronRight aria-hidden="true" size={18} />
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Show project image ${index + 1}`}
                aria-current={index === current ? "true" : undefined}
                className={`h-2.5 w-2.5 rounded-pill border border-border-strong ${
                  index === current ? "bg-accent" : "bg-background-raised"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
