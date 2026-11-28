import { describe, expect, it } from 'vitest';
import { validateStudyEntryName } from './study-entry-validation';
describe('validateStudyEntryName', () => {
  it('rejects blank and whitespace-only names', () => {
    expect(validateStudyEntryName('', 70, [])).toBe('Enter a name before adding it.');
    expect(validateStudyEntryName('   ', 70, [])).toBe('Enter a name before adding it.');
  });
  it('accepts a trimmed name within the configured limit', () => {
    expect(validateStudyEntryName('  Mathematics  ', 70, [])).toBeNull();
  });
  it('rejects names longer than the configured limit', () => {
    expect(validateStudyEntryName('x'.repeat(71), 70, [])).toBe('Use 70 characters or fewer.');
  });
  it('rejects duplicate names without case sensitivity', () => {
    expect(validateStudyEntryName('biology', 70, ['Biology'])).toBe('An entry with this name already exists.');
  });
  it('allows the same chapter title when existing names are scoped to another subject', () => {
    expect(validateStudyEntryName('Introduction', 100, [])).toBeNull();
  });
});
