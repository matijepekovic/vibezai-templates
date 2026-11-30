import { z } from "zod";
import { optionalLongText, requiredText } from "../../shared/fields";
import { noteLabels } from "./labels";
import type { NoteInput } from "./types";

/** The shape a note must have before it is saved. Server only. */
export const noteInputSchema: z.ZodType<NoteInput, unknown> = z.object({
  title: requiredText(noteLabels.title),
  body: optionalLongText(noteLabels.body),
});
