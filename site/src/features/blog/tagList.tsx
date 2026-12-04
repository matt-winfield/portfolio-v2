import { cn } from "@/utils/misc";

type TagListProps = {
  tags: string[];
  className?: string;
  /** The tags' language, when it isn't the page's */
  lang?: string;
};

export const TagList = ({ tags, className, lang }: TagListProps) => {
  return (
    <ul lang={lang} className={cn("flex flex-wrap gap-1.5", className)}>
      {tags.map((tag) => (
        <li key={tag} className="rounded-sm border px-2 py-0.5 text-xs text-muted-foreground">
          {tag}
        </li>
      ))}
    </ul>
  );
};
