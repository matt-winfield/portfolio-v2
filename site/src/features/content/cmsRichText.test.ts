// @vitest-environment node
import {
  type LexicalNode,
  prepareRichText,
  splitParagraphs,
  textFormats,
} from "./cmsRichText.server";
import { toMetaRanges } from "./highlight.server";
import type { RichTextNode } from "./types";

const text = (value: string, format = 0): LexicalNode => ({ type: "text", text: value, format });
const prepared = (value: string): RichTextNode => ({ type: "text", text: value, formats: [] });

describe("prepareRichText", () => {
  it("moves a nested list into its parent item, as HTML has it", async () => {
    const nodes = await prepareRichText(
      {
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
      },
      "https://cms.example.com",
    );
    expect(nodes).toEqual([
      {
        type: "list",
        ordered: false,
        items: [
          [prepared("Parent"), { type: "list", ordered: false, items: [[prepared("Child")]] }],
        ],
      },
    ]);
  });

  it("resolves uploads to absolute image URLs", async () => {
    const nodes = await prepareRichText(
      {
        type: "root",
        children: [
          {
            type: "upload",
            value: {
              id: 1,
              alt: "Alt",
              url: "/api/media/file/a.png",
              updatedAt: "",
              createdAt: "",
            },
          },
        ],
      },
      "https://cms.example.com",
    );
    expect(nodes).toEqual([
      {
        type: "image",
        image: { url: "https://cms.example.com/api/media/file/a.png", altText: "Alt" },
      },
    ]);
  });

  it("skips nodes it doesn't know", async () => {
    const unknown = { type: "mystery" } as unknown as LexicalNode;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await prepareRichText({ type: "root", children: [unknown] }, "https://x")).toEqual([]);
    warn.mockRestore();
  });
});

describe("textFormats", () => {
  it("decodes Lexical's format bitmask", () => {
    expect(textFormats(0)).toEqual([]);
    expect(textFormats(1 | 16)).toEqual(["bold", "code"]);
  });
});

describe("splitParagraphs", () => {
  it("splits at double line breaks", () => {
    const linebreak: RichTextNode = { type: "linebreak" };
    expect(splitParagraphs([prepared("a"), linebreak, linebreak, prepared("b")])).toEqual([
      [prepared("a")],
      [prepared("b")],
    ]);
    expect(splitParagraphs([prepared("a"), linebreak, prepared("b")])).toEqual([
      [prepared("a"), linebreak, prepared("b")],
    ]);
  });
});

describe("toMetaRanges", () => {
  it("collapses consecutive lines into ranges", () => {
    expect(toMetaRanges([11])).toBe("{11}");
    expect(toMetaRanges([7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 28, 29, 30])).toBe(
      "{7-19,28-30}",
    );
    expect(toMetaRanges([3, 1, 2, 2, 9])).toBe("{1-3,9}");
  });
});
