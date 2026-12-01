import { randomUUID } from 'node:crypto';

/** Code fence languages in the original MDX, mapped to the CMS's code block languages. */
const fenceLanguages: Record<string, string> = {
    '': 'plaintext',
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    sh: 'shell',
    bash: 'shell',
    json: 'json',
};

/** `![alt](/images/file)` on a line of its own. */
const imageLine = /^!\[([^\]]*)\]\(\/images\/([^)\s]+)\)\s*$/;
const imagePlaceholder = /^@@image:([^|@]+)\|([^@]*)@@$/;

/**
 * Prepares the original MDX for Payload's Markdown-to-Lexical converter:
 * - Code fence languages are normalised to the CMS's code block languages (bare fences become
 *   plaintext, `ts` and `tsx` become typescript, and so on), and fence metadata is dropped.
 * - Images (`![alt](/images/file)` lines) become placeholder paragraphs, because the converter
 *   doesn't create upload nodes. `replaceImagePlaceholders` swaps them for uploads afterwards.
 *
 * Returns the Markdown and the image files it references.
 */
export function prepareMarkdown(source: string): {
    markdown: string;
    imageFiles: string[];
} {
    const imageFiles: string[] = [];
    let inFence = false;

    const lines = source.split('\n').map((line) => {
        // Opening fences can carry rehype-pretty-code metadata (e.g. "```ts {11}" highlights line
        // 11). The CMS code block has nowhere to keep it, so it's dropped.
        const fence = /^(\s*)```(\w*)(?:\s.*)?$/.exec(line);
        if (fence) {
            const [, indent, language = ''] = fence;
            if (inFence) {
                inFence = false;
                return line;
            }
            inFence = true;
            return `${indent}\`\`\`${fenceLanguages[language] ?? language}`;
        }
        const image = inFence ? null : imageLine.exec(line);
        if (image) {
            const [, alt = '', file = ''] = image;
            imageFiles.push(file);
            // Blank lines around it, so each image is a paragraph of its own
            return `\n@@image:${file}|${alt}@@\n`;
        }
        return line;
    });

    return { markdown: lines.join('\n'), imageFiles };
}

interface LexicalNode {
    type: string;
    children?: LexicalNode[];
    text?: string;
    [key: string]: unknown;
}

/**
 * Replaces the image placeholder paragraphs from `prepareMarkdown` with upload nodes pointing at
 * the media documents. `mediaIdFor` maps an image file name to its media document ID.
 */
export function replaceImagePlaceholders<T extends { root: LexicalNode }>(
    state: T,
    mediaIdFor: (file: string) => number | string,
): T {
    return { ...state, root: replaceInNode(state.root, mediaIdFor) };
}

function replaceInNode(
    node: LexicalNode,
    mediaIdFor: (file: string) => number | string,
): LexicalNode {
    if (!node.children) {
        return node;
    }
    return {
        ...node,
        children: node.children.map((child) => {
            const placeholder = placeholderIn(child);
            return placeholder
                ? uploadNode(mediaIdFor(placeholder.file))
                : replaceInNode(child, mediaIdFor);
        }),
    };
}

/** The image file, if this node is a paragraph holding only an image placeholder. */
function placeholderIn(node: LexicalNode): { file: string } | undefined {
    if (node.type !== 'paragraph' || node.children?.length !== 1) {
        return undefined;
    }
    const [only] = node.children;
    const match =
        only?.type === 'text'
            ? imagePlaceholder.exec(only.text?.trim() ?? '')
            : null;
    return match?.[1] ? { file: match[1] } : undefined;
}

function uploadNode(mediaId: number | string): LexicalNode {
    return {
        type: 'upload',
        version: 3,
        format: '',
        id: randomUUID(),
        fields: {},
        relationTo: 'media',
        value: mediaId,
    };
}
