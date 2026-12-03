import { describe, expect, it } from "vitest";

import {
  applyCodeHighlights,
  parseLineHighlights,
  prepareMarkdown,
  replaceImagePlaceholders,
  splitQuoteParagraphs,
} from "./markdown";

describe("prepareMarkdown", () => {
  it("normalises opening fence languages and leaves closing fences alone", () => {
    const source = [
      "```ts",
      "const a = 1;",
      "```",
      "",
      "```",
      "plain",
      "```",
      "```sh",
      "ls",
      "```",
    ].join("\n");
    expect(prepareMarkdown(source).markdown).toBe(
      [
        "```typescript",
        "const a = 1;",
        "```",
        "",
        "```plaintext",
        "plain",
        "```",
        "```shell",
        "ls",
        "```",
      ].join("\n"),
    );
  });

  it("drops fence metadata such as line highlights", () => {
    expect(prepareMarkdown("```ts {11}\nx\n```\n![a](/images/a.png)").markdown).toBe(
      "```typescript\nx\n```\n\n@@image:a.png|a@@\n",
    );
  });

  it("keeps languages it doesn't know", () => {
    expect(prepareMarkdown("```csharp\nx\n```").markdown).toBe("```csharp\nx\n```");
  });

  it("turns image lines into placeholder paragraphs and lists the images", () => {
    const source = "Text\n![Folder structure](/images/a.png)\n![Other](/images/b.png)\nMore";
    const { markdown, images } = prepareMarkdown(source);
    expect(images).toEqual([
      { file: "a.png", alt: "Folder structure" },
      { file: "b.png", alt: "Other" },
    ]);
    expect(markdown).toBe(
      "Text\n\n@@image:a.png|Folder structure@@\n\n\n@@image:b.png|Other@@\n\nMore",
    );
  });

  it("ignores image syntax inside code blocks", () => {
    const { images } = prepareMarkdown("```md\n![x](/images/a.png)\n```");
    expect(images).toEqual([]);
  });
});

describe("replaceImagePlaceholders", () => {
  it("swaps placeholder paragraphs for upload nodes, leaving other nodes alone", () => {
    const state = {
      root: {
        type: "root",
        children: [paragraph("Hello"), paragraph("@@image:a.png|Alt@@")],
      },
    };
    const result = replaceImagePlaceholders(state, (file) => (file === "a.png" ? 7 : -1));
    expect(result.root.children?.[0]).toEqual(paragraph("Hello"));
    expect(result.root.children?.[1]).toMatchObject({
      type: "upload",
      relationTo: "media",
      value: 7,
      version: 3,
    });
  });
});

function paragraph(text: string) {
  return { type: "paragraph", children: [{ type: "text", text }] };
}

describe("code highlights and quote paragraphs", () => {
  it("returns each code block's line highlights, in order", () => {
    const source = "```ts {11}\na\n```\n```\nb\n```\n```tsx {7-19,28-30}\nc\n```";
    const { markdown, codeHighlights } = prepareMarkdown(source);
    expect(codeHighlights).toEqual(["{11}", "", "{7-19,28-30}"]);
    expect(markdown).toContain("```tsx\nc");
  });

  it("applies highlights to code blocks in document order", () => {
    const state = {
      root: { type: "root", children: [codeBlock("a"), paragraph("x"), codeBlock("b")] },
    };
    const result = applyCodeHighlights(state, ["{1}", ""]);
    expect(result.root.children?.[0]).toMatchObject({ fields: { highlightLines: [1] } });
    expect(result.root.children?.[2]).not.toHaveProperty("fields.highlightLines");
  });

  it("parses line highlights into line numbers", () => {
    expect(parseLineHighlights("{11}")).toEqual([11]);
    expect(parseLineHighlights("{7-9,28-30}")).toEqual([7, 8, 9, 28, 29, 30]);
    expect(parseLineHighlights("")).toEqual([]);
  });

  it("marks blank quote lines and turns the markers into double line breaks", () => {
    expect(prepareMarkdown("> a\n>\n> b").markdown).toBe("> a\n> @@paragraph@@\n> b");
    const state = {
      root: {
        type: "root",
        children: [
          { type: "quote", children: [{ type: "text", text: "a@@paragraph@@b", format: 0 }] },
        ],
      },
    };
    expect(splitQuoteParagraphs(state).root.children?.[0]?.children?.map((n) => n.type)).toEqual([
      "text",
      "linebreak",
      "linebreak",
      "text",
    ]);
  });
});

function codeBlock(code: string) {
  return { type: "block", fields: { blockType: "Code", code } };
}
