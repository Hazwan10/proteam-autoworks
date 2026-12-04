"use client";

import { useState, useTransition, type FormEvent } from "react";
import { updateBooking, type FormState } from "@/app/admin/actions";
import { Field } from "@/components/field";
import { STATUSES, type Status } from "@/lib/site";

export function UpdateForm({ id, status }: { id: string; status: Status }) {
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();
  const [remark, setRemark] = useState("");
  const [chosen, setChosen] = useState<Status>(status);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateBooking({}, data);
      setState(result);
      if (result.saved) setRemark("");
    });
  }

  return (
    <form onSubmit={submit} className="mt-5 space-y-6">
      <input type="hidden" name="id" value={id} />
      <fieldset>
        <legend className="mb-2 font-medium">Status</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {STATUSES.map((item) => (
            <label
              key={item}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border border-field px-4 hover:border-navy hover:bg-steel has-checked:border-navy has-checked:bg-navy has-checked:text-white"
            >
              <input
                type="radio" name="status" value={item} checked={chosen === item}
                onChange={() => setChosen(item)} className="size-5 accent-red"
              />
              {item}
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="remark" label="Technician remark (optional)" hint="The customer can read this on the tracking page.">
        {(props) => (
          <textarea
            {...props} name="remark" rows={4} maxLength={500} value={remark}
            onChange={(event) => setRemark(event.target.value)} className="field py-3"
          />
        )}
      </Field>
      <p role="status" className={`font-medium empty:hidden ${state.saved ? "text-green" : "text-red"}`}>{state.message}</p>
      <button type="submit" disabled={pending} className="btn btn-primary max-sm:w-full">{pending ? "Saving" : "Save update"}</button>
    </form>
  );
}
