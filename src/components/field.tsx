import type { ReactNode } from "react";

type Props = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby": string | undefined }) => ReactNode;
};

/** A labelled form control with its hint and error connected for screen readers. */
export function Field({ id, label, error, hint, children }: Props) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">{label}</label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-[15px] text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 font-medium text-red">{error}</p>}
    </div>
  );
}
