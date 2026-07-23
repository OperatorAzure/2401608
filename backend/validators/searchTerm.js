// OWASP Proactive Control C3: Validate All Inputs.
// Allowlist (positive) validation: reject anything that isn't explicitly permitted,
// rather than trying to blocklist known-bad patterns.

const MIN_LENGTH = 1;
const MAX_LENGTH = 50;
const ALLOWLIST_PATTERN = /^[a-zA-Z0-9\s\-_]+$/;

/**
 * Validates a search term.
 * @param {unknown} rawTerm
 * @returns {{ valid: true, value: string } | { valid: false, error: string }}
 */
function validateSearchTerm(rawTerm) {
  if (typeof rawTerm !== "string") {
    return { valid: false, error: "Search term must be a string." };
  }

  const value = rawTerm.trim();

  if (value.length < MIN_LENGTH || value.length > MAX_LENGTH) {
    return {
      valid: false,
      error: `Search term must be between ${MIN_LENGTH} and ${MAX_LENGTH} characters.`,
    };
  }

  if (!ALLOWLIST_PATTERN.test(value)) {
    return {
      valid: false,
      error: "Invalid characters detected. Only letters, numbers, spaces, -, and _ are allowed.",
    };
  }

  return { valid: true, value };
}

module.exports = { validateSearchTerm, MIN_LENGTH, MAX_LENGTH, ALLOWLIST_PATTERN };
