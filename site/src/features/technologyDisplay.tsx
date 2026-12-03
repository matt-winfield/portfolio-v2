import { forwardRef } from "react";

import { technologyIcons } from "./content/technologyIcons";
import type { Technology } from "./content/types";

interface TechnologyDisplayProps {
  technology: Technology;
}

export const TechnologyDisplay = forwardRef<HTMLDivElement, TechnologyDisplayProps>(
  ({ technology }, ref) => (
    <div
      key={technology.name}
      ref={ref}
      className="my-1 flex items-center justify-center gap-2 rounded-md bg-card px-3 py-2"
    >
      {technology.iconKeys.length > 0 && (
        <div className="flex items-center justify-center gap-1">
          {technology.iconKeys.map((iconKey, index) => {
            const Icon = technologyIcons[iconKey];
            return Icon ? (
              <Icon
                key={`${technology.name}-${index}`}
                className="h-[1em] w-[1em] fill-accent-foreground"
              />
            ) : null;
          })}
        </div>
      )}
      <span>{technology.name}</span>
    </div>
  ),
);
TechnologyDisplay.displayName = "TechnologyDisplay";
