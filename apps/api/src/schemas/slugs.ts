import { z } from "zod";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const slugSchema = z
  .string()
  .min(1, "required")
  .regex(
    SLUG_REGEX,
    "must be a slug (lowercase letters, digits, hyphens only; no leading/trailing hyphen)"
  );
