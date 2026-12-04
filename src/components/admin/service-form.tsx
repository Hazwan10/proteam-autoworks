"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveService, type FormState } from "@/app/admin/actions";
import { Field } from "@/components/field";
import type { StaffService } from "@/lib/types";

type Props = { categories: { id: number; name: string }[]; service?: StaffService };

export function ServiceForm({ categories, service }: Props) {
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();

  // Submitted by hand because React clears a form after its action runs, and a
  // rejected save must keep what was typed.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => setState((await saveService({}, data)) ?? {}));
  }

  const errors = state.errors ?? {};
  return (
    <form onSubmit={submit} noValidate className="mt-8 space-y-6">
      <input type="hidden" name="id" value={service?.id ?? ""} />
      <Field id="name" label="Service name" error={errors.name}>
        {(props) => <input {...props} name="name" type="text" defaultValue={service?.name} maxLength={80} required className="field" />}
      </Field>
      <Field id="category" label="Category" error={errors.category}>
        {(props) => (
          <select {...props} name="category" defaultValue={service?.category_id ?? ""} required className="field">
            <option value="">Choose a category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        )}
      </Field>
      <Field id="description" label="Description" hint="One or two sentences on what the work includes." error={errors.description}>
        {(props) => <textarea {...props} name="description" rows={3} defaultValue={service?.description} maxLength={300} required className="field py-3" />}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="duration" label="Duration in minutes" error={errors.duration}>
          {(props) => <input {...props} name="duration" type="text" inputMode="numeric" defaultValue={service?.duration_minutes} required className="field" />}
        </Field>
        <Field id="price" label="Starting price in RM" error={errors.price}>
          {(props) => <input {...props} name="price" type="text" inputMode="decimal" defaultValue={service?.starting_price} required className="field" />}
        </Field>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <input type="checkbox" name="visible" defaultChecked={service?.is_active ?? true} className="size-5 accent-red" />
        Show in the catalogue
      </label>
      <p role="alert" className="font-medium text-red empty:hidden">{state.message}</p>
      <button type="submit" disabled={pending} className="btn btn-primary max-sm:w-full">{pending ? "Saving" : "Save service"}</button>
    </form>
  );
}
