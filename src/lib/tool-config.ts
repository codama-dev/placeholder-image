/**
 * TOOL CONFIGURATION
 *
 * Update these values for each new tool.
 * This is the single source of truth for tool-specific settings.
 */

export const TOOL_CONFIG = {
  /** Display name of the tool (e.g. "JSON Formatter") */
  name: 'Placeholder Image Generator',

  /** Short tagline (e.g. "Format and validate JSON instantly") */
  tagline: 'Generate placeholder images for mockups and wireframes',

  /** Full URL of the deployed tool */
  url: 'https://free-placeholder-image.codama.dev/',

  /** localStorage key prefix to avoid collisions between tools */
  storagePrefix: 'codama-placeholder-image',
} as const
