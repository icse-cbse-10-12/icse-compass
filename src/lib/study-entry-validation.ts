/** Validate a user-created subject or chapter name before saving it locally. */
export function validateStudyEntryName(value: string, maxLength: number, existingNames: readonly string[]): string | null {
  const name = value.trim();
  if (!name) return 'Enter a name before adding it.';
  if (name.length > maxLength) return `Use ${maxLength} characters or fewer.`;
  if (existingNames.some((existing) => existing.trim().toLowerCase() === name.toLowerCase())) return 'An entry with this name already exists.';
  return null;
}
