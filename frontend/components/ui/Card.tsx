import { HTMLAttributes, ReactNode, forwardRef } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padded?: boolean;
  as?: "div" | "section" | "article" | "aside";
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    hoverable = false,
    padded = true,
    as: Tag = "div",
    className = "",
    children,
    ...rest
  },
  ref,
) {
  return (
    <Tag
      ref={ref as never}
      className={[
        "relative rounded-2xl bg-white",
        "ring-1 ring-zinc-200/80",
        "shadow-card",
        hoverable
          ? "transition-all duration-200 ease-out hover:-translate-y-px hover:shadow-card-hover hover:ring-zinc-300"
          : "",
        padded ? "p-6" : "",
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </Tag>
  );
});

interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}

export function CardHeader({
  title,
  description,
  actions,
  eyebrow,
  className = "",
  ...rest
}: CardHeaderProps) {
  return (
    <div
      className={[
        "flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4",
        "pb-5 mb-5 border-b border-zinc-100",
        className,
      ].join(" ")}
      {...rest}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-eyebrow uppercase text-zinc-500 mb-2">{eyebrow}</p>
        ) : null}
        {title ? (
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 truncate">
            {title}
          </h2>
        ) : null}
        {description ? (
          <p className="text-sm text-zinc-500 mt-1 leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2 shrink-0">{actions}</div> : null}
    </div>
  );
}

export function CardBody({
  className = "",
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...rest} />;
}

export function CardFooter({
  className = "",
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={["pt-5 mt-5 border-t border-zinc-100", className].join(" ")}
      {...rest}
    />
  );
}
