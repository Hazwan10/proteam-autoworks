"use client";

import { useActionState, useRef } from "react";
import type { FormState } from "@/app/admin/actions";

type Props = {
  id: string;
  label: string;
  title: string;
  warning: string;
  action: (state: FormState, data: FormData) => Promise<FormState>;
};

/** A delete button that asks for confirmation. Escape or Cancel closes it without deleting. */
export function DeleteButton({ id, label, title, warning, action }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, submit, pending] = useActionState(action, {});
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="btn border border-red text-red hover:bg-red hover:text-white">
        {label}
      </button>
      <dialog
        ref={dialog} aria-labelledby="delete-title" aria-describedby="delete-warning"
        className="m-auto w-[min(100%-2rem,28rem)] rounded-lg bg-white p-6 text-navy backdrop:bg-navy/70 sm:p-8"
      >
        <h2 id="delete-title" className="text-2xl">{title}</h2>
        <p id="delete-warning" className="mt-3">{warning}</p>
        <p role="alert" className="mt-3 font-medium text-red empty:hidden">{state.message}</p>
        <form action={submit} className="mt-6 flex flex-col gap-3 sm:flex-row-reverse sm:justify-start">
          <input type="hidden" name="id" value={id} />
          <button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Deleting" : label}</button>
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className="btn btn-secondary">Cancel</button>
        </form>
      </dialog>
    </>
  );
}
