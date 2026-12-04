"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import * as database from "@/lib/database";
import { GENERIC_ERROR, messageFor } from "@/lib/messages";
import { STATUSES } from "@/lib/site";
import { currentStaff, endSession, startSession } from "@/lib/staff";

export type FormState = { message?: string; saved?: boolean; errors?: Record<string, string> };

function failure(error: unknown): FormState {
  if (error instanceof database.DatabaseError) return { message: messageFor(error.message) };
  console.error(error);
  return { message: `${GENERIC_ERROR} Nothing was saved.` };
}

export async function login(_: FormState, data: FormData): Promise<FormState> {
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  if (!email || !password) return { message: "Enter both your email and password." };

  try {
    const result = await startSession(email, password);
    if (result === "wrong") return { message: "The email or password is wrong." };
    if (result === "refused") return { message: "Login did not go through. Wait a minute and try again." };
    if (result === "not-staff") return { message: "This account has no staff access. Ask the workshop lead to add it." };
  } catch (error) {
    console.error(error);
    return { message: GENERIC_ERROR };
  }
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

const updateSchema = z.object({
  id: z.uuid(),
  status: z.enum(STATUSES),
  remark: z.string().trim().max(500, "Keep the remark to 500 characters or fewer."),
});

export async function updateBooking(_: FormState, data: FormData): Promise<FormState> {
  const parsed = updateSchema.safeParse(Object.fromEntries(data));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  const { id, status, remark } = parsed.data;
  try {
    await database.updateBooking(await currentStaff(), id, status, remark);
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/admin", "layout");
  return { saved: true, message: "Saved. The customer sees this on the tracking page." };
}

export async function deleteBooking(_: FormState, data: FormData): Promise<FormState> {
  const id = z.uuid().safeParse(data.get("id"));
  if (!id.success) return { message: messageFor("NOT_FOUND") };
  try {
    await database.deleteBooking(await currentStaff(), id.data);
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/admin", "layout");
  redirect("/admin");
}

const wholeNumber = (message: string) => z.string().regex(/^\d{1,5}$/, message).transform(Number);

const serviceSchema = z.object({
  id: z.union([z.uuid(), z.literal("").transform(() => null)]),
  category: wholeNumber("Choose a category."),
  name: z.string().trim().min(2, "Enter a service name.").max(80, "Use 80 characters or fewer."),
  description: z.string().trim().min(10, "Describe the service in at least 10 characters.").max(300, "Use 300 characters or fewer."),
  duration: wholeNumber("Enter the duration in whole minutes.")
    .refine((value) => value >= 15 && value <= 2400, "Enter between 15 and 2400 minutes."),
  price: z.string().trim().regex(/^\d{1,6}(\.\d{1,2})?$/, "Enter a price in RM, such as 80 or 79.50.").transform(Number),
  visible: z.literal("on").optional(),
});

export async function saveService(_: FormState, data: FormData): Promise<FormState> {
  const parsed = serviceSchema.safeParse(Object.fromEntries(data));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { errors, message: "Check the marked fields. Nothing was saved." };
  }
  const service = parsed.data;
  try {
    await database.saveService(await currentStaff(), service.id, {
      category_id: service.category,
      name: service.name,
      description: service.description,
      duration_minutes: service.duration,
      starting_price: service.price,
      is_active: service.visible === "on",
    });
  } catch (error) {
    if (error instanceof database.DatabaseError && error.message === "NAME_TAKEN") {
      return { errors: { name: messageFor("NAME_TAKEN") }, message: "Check the marked fields. Nothing was saved." };
    }
    return failure(error);
  }
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  redirect("/admin/services");
}

export async function deleteService(_: FormState, data: FormData): Promise<FormState> {
  const id = z.uuid().safeParse(data.get("id"));
  if (!id.success) return { message: messageFor("NOT_FOUND") };
  try {
    await database.deleteService(await currentStaff(), id.data);
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/");
  revalidatePath("/admin", "layout");
  redirect("/admin/services");
}
