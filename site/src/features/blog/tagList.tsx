import { cn } from "@/utils/misc";

type TagListProps = {
  tags: string[];
  className?: string;
};

export const TagList = ({ tags, className }: TagListProps) => {
  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {tags.map((tag) => (
        <li key={tag} className="rounded-sm border px-2 py-0.5 text-xs text-muted-foreground">
          {tag}
        </li>
      ))}
    </ul>
  );
};
