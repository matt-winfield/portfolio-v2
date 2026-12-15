/**
 * posthog-js's session recorder and dead-click extensions, bundled with the site (see
 * posthogClient.ts's loadExtensions). Imported through this module so their chunk is named after
 * it: chunks named after the originals would still match ad-block lists' file-name rules.
 */
// They register themselves on window when imported, so the imports are the point
// oxlint-disable-next-line import/no-unassigned-import
import "posthog-js/dist/posthog-recorder";
// oxlint-disable-next-line import/no-unassigned-import
import "posthog-js/dist/dead-clicks-autocapture";
