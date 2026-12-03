import { render, screen } from "@testing-library/react";

import type { RichTextNode, TextFormat } from "@/features/content/types";

import { RichText } from "./richText";

const text = (value: string, formats: TextFormat[] = []): RichTextNode => ({
  type: "text",
  text: value,
  formats,
});

describe("RichText", () => {
  it("renders headings with linkable IDs like MDX does", () => {
    render(<RichText nodes={[{ type: "heading", level: 2, children: [text("Step 1")] }]} />);
    expect(screen.getByRole("heading", { level: 2, name: "Step 1" })).toHaveAttribute(
      "id",
      "step-1",
    );
  });

  it("renders paragraphs, formatting, links and lists", () => {
    render(
      <RichText
        nodes={[
          {
            type: "paragraph",
            children: [
              text("Bold", ["bold"]),
              text(" and "),
              text("code", ["code"]),
              {
                type: "link",
                url: "https://example.com",
                newTab: false,
                children: [text("a link")],
              },
            ],
          },
          { type: "list", ordered: true, items: [[text("First")]] },
        ]}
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

  it("renders nested lists inside their parent item", () => {
    const { container } = render(
      <RichText
        nodes={[
          {
            type: "list",
            ordered: false,
            items: [[text("Parent"), { type: "list", ordered: false, items: [[text("Child")]] }]],
          },
        ]}
      />,
    );
    expect(container.querySelectorAll(":scope > ul > li")).toHaveLength(1);
    expect(container.querySelector("ul > li > ul > li")?.textContent).toBe("Child");
  });

  it("renders a quote's paragraphs", () => {
    const { container } = render(
      <RichText nodes={[{ type: "quote", paragraphs: [[text("Said")], [text("Who")]] }]} />,
    );
    expect(container.querySelectorAll("blockquote > p")).toHaveLength(2);
  });

  it("renders images and highlighted code", () => {
    const { container } = render(
      <RichText
        nodes={[
          { type: "image", image: { url: "https://cms.example.com/a.png", altText: "A picture" } },
          { type: "code", html: '<figure data-rehype-pretty-code-figure=""><pre>x</pre></figure>' },
        ]}
      />,
    );
    expect(screen.getByRole("img", { name: "A picture" })).toHaveAttribute(
      "src",
      "https://cms.example.com/a.png",
    );
    expect(container.querySelector("figure[data-rehype-pretty-code-figure] pre")).not.toBeNull();
  });
});
