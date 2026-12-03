import { createFileRoute } from "@tanstack/react-router";

import { handlePreviewRequest } from "@/features/preview/preview.server";

/** Turns draft previews on (a signed link from the CMS's Preview button) or off (`?exit`). */
export const Route = createFileRoute("/preview")({
  server: { handlers: { GET: ({ request }) => handlePreviewRequest(request) } },
});
