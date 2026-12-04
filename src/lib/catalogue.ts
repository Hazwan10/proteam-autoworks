import "server-only";
import { listCatalogue } from "./database.ts";

/** Returns null when the database cannot be reached, so pages can say so. */
export async function getCatalogue() {
  try {
    return await listCatalogue();
  } catch (error) {
    console.error(error);
    return null;
  }
}
