/**
 * posthog-js's session recorder, dead-click and web-vitals extensions, bundled with the site (see
 * posthogClient.ts's loadExtensions). Imported through this module so their chunk is named after
 * it: chunks named after the originals would still match ad-block lists' file-name rules. Web
 * vitals is the with-attribution flavour, which posthog-js asks for unless attribution is off.
 */
// They register themselves on window when imported, so the imports are the point
// oxlint-disable-next-line import/no-unassigned-import
import "posthog-js/dist/posthog-recorder";
// oxlint-disable-next-line import/no-unassigned-import
import "posthog-js/dist/dead-clicks-autocapture";
// oxlint-disable-next-line import/no-unassigned-import
import "posthog-js/dist/web-vitals-with-attribution";
