"use client";

import { FieldLabel, useField, useFormFields } from "@payloadcms/ui";
import type { NumberFieldClientComponent } from "payload";
import { type MouseEvent, useRef } from "react";

import { rangeBetween } from "./lineRanges";

/**
 * The code block's "Highlight lines" field: the block's code, line by line. Click a line to
 * highlight it (or un-highlight it), shift-click to toggle a whole range. Stores the line numbers,
 * which the site passes to rehype-pretty-code.
 */
export const HighlightLinesField: NumberFieldClientComponent = ({ path, field }) => {
  const { value, setValue } = useField<number[]>({ path });
  // The block's code field sits next to this one
  const codePath = path.replace(/highlightLines$/, "code");
  const code = useFormFields(([fields]) => fields[codePath]?.value);
  const lastClicked = useRef<number | undefined>(undefined);

  const lines = typeof code === "string" ? code.split("\n") : [];
  const highlighted = new Set(value ?? []);

  const onLineClick = (line: number, event: MouseEvent) => {
    const from = event.shiftKey && lastClicked.current ? lastClicked.current : line;
    const range = rangeBetween(from, line);
    // A range takes the clicked line's new state
    const highlight = !highlighted.has(line);
    for (const each of range) {
      if (highlight) {
        highlighted.add(each);
      } else {
        highlighted.delete(each);
      }
    }
    lastClicked.current = line;
    setValue([...highlighted].toSorted((a, b) => a - b));
  };

  return (
    <div className="field-type" style={{ marginTop: "1rem" }}>
      <FieldLabel label={field.label ?? "Highlight lines"} path={path} />
      <p style={{ margin: "0.25rem 0 0.5rem", color: "var(--theme-elevation-500)" }}>
        Click a line to highlight it; shift-click to highlight a range.
        {highlighted.size > 0 && (
          <>
            {" "}
            <button type="button" onClick={() => setValue([])} style={linkButtonStyle}>
              Clear
            </button>
          </>
        )}
      </p>
      {lines.length === 0 ? (
        <p style={{ color: "var(--theme-elevation-500)" }}>Add some code first.</p>
      ) : (
        <ol style={listStyle}>
          {lines.map((text, index) => {
            const line = index + 1;
            const isHighlighted = highlighted.has(line);
            return (
              <li key={line}>
                <button
                  type="button"
                  aria-pressed={isHighlighted}
                  onClick={(event) => onLineClick(line, event)}
                  style={{
                    ...lineStyle,
                    background: isHighlighted ? "var(--theme-success-150)" : "transparent",
                  }}
                >
                  <span style={lineNumberStyle}>{line}</span>
                  <span>{text || " "}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};

const listStyle = {
  listStyle: "none",
  margin: 0,
  padding: "0.5rem 0",
  border: "1px solid var(--theme-elevation-150)",
  borderRadius: "var(--style-radius-s)",
  maxHeight: "24rem",
  overflow: "auto",
  fontFamily: "var(--font-mono)",
  fontSize: "0.8125rem",
} as const;

const lineStyle = {
  display: "flex",
  gap: "1rem",
  width: "100%",
  padding: "0 0.75rem",
  border: 0,
  textAlign: "left",
  whiteSpace: "pre",
  cursor: "pointer",
  color: "inherit",
  font: "inherit",
} as const;

const lineNumberStyle = {
  minWidth: "2ch",
  textAlign: "right",
  color: "var(--theme-elevation-400)",
  userSelect: "none",
} as const;

const linkButtonStyle = {
  border: 0,
  background: "none",
  padding: 0,
  color: "var(--theme-success-500)",
  textDecoration: "underline",
  cursor: "pointer",
} as const;
