import { forwardRef } from "react";

import type { Technology } from "./content/types";
import { TechnologyIcon } from "./technologyIcon";

interface TechnologyDisplayProps {
  technology: Technology;
}

export const TechnologyDisplay = forwardRef<HTMLDivElement, TechnologyDisplayProps>(
  ({ technology }, ref) => (
    <div
      key={technology.name}
      ref={ref}
      className="flex items-center justify-center gap-2 rounded-md border bg-card px-3 py-1.5"
    >
      {technology.iconKeys.length > 0 && (
        <div className="flex items-center justify-center gap-1">
          {technology.iconKeys.map((iconKey, index) => (
            <TechnologyIcon key={`${iconKey}-${index}`} iconKey={iconKey} />
          ))}
        </div>
      )}
      <span>{technology.name}</span>
    </div>
  ),
);
TechnologyDisplay.displayName = "TechnologyDisplay";
