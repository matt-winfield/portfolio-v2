import { render, screen } from "@testing-library/react";

import type { RichTextNode } from "@/features/content/types";

import { RichText } from "./richText";

const text = (value: string, format = 0): RichTextNode => ({ type: "text", text: value, format });

describe("RichText", () => {
  it("renders headings with linkable IDs like MDX does", () => {
    render(
      <RichText
        root={{
          type: "root",
          children: [{ type: "heading", tag: "h2", children: [text("Step 1")] }],
        }}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Step 1" })).toHaveAttribute(
      "id",
      "step-1",
    );
  });

  it("renders paragraphs, formatting, links and lists", () => {
    render(
      <RichText
        root={{
          type: "root",
          children: [
            {
              type: "paragraph",
              children: [
                text("Bold", 1),
                text(" and "),
                text("code", 16),
                { type: "link", url: "https://example.com", children: [text("a link")] },
              ],
            },
            {
              type: "list",
              listType: "number",
              children: [{ type: "listitem", children: [text("First")] }],
            },
          ],
        }}
      />,
    );
    expect(screen.getByText("Bold").tagName).toBe("STRONG");
    expect(screen.getByText("code").tagName).toBe("CODE");
    expect(screen.getByRole("link", { name: "a link" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
    expect(screen.getByRole("listitem").parentElement?.tagName).toBe("OL");
  });

  it("puts nested lists inside the previous item, like MDX", () => {
    const { container } = render(
      <RichText
        root={{
          type: "root",
          children: [
            {
              type: "list",
              listType: "bullet",
              children: [
                { type: "listitem", children: [text("Parent")] },
                {
                  type: "listitem",
                  children: [
                    {
                      type: "list",
                      listType: "bullet",
                      children: [{ type: "listitem", children: [text("Child")] }],
                    },
                  ],
                },
              ],
            },
          ],
        }}
      />,
    );
    expect(container.querySelectorAll(":scope > ul > li")).toHaveLength(1);
    expect(container.querySelector("ul > li > ul > li")?.textContent).toBe("Child");
  });

  it("renders resolved images and highlighted code", () => {
    const { container } = render(
      <RichText
        root={{
          type: "root",
          children: [
            {
              type: "upload",
              image: { url: "https://cms.example.com/a.png", altText: "A picture" },
            },
            {
              type: "code",
              html: '<figure data-rehype-pretty-code-figure=""><pre>x</pre></figure>',
            },
          ],
        }}
      />,
    );
    expect(screen.getByRole("img", { name: "A picture" })).toHaveAttribute(
      "src",
      "https://cms.example.com/a.png",
    );
    expect(container.querySelector("figure[data-rehype-pretty-code-figure] pre")).not.toBeNull();
  });
});
