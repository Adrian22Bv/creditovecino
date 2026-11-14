interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`max-w-2xl ${className}`}>
      {eyebrow && (
        <p className="mb-3 text-sm font-semibold text-primary-dark">
          {eyebrow}
        </p>
      )}

      <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {title}
      </h2>

      {description && (
        <p className="mt-4 text-base leading-7 text-muted">
          {description}
        </p>
      )}
    </div>
  );
}
