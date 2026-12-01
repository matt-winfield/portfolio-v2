import { describe, expect, it } from 'vitest';

import { prepareMarkdown, replaceImagePlaceholders } from './markdown';

describe('prepareMarkdown', () => {
    it('normalises opening fence languages and leaves closing fences alone', () => {
        const source = [
            '```ts',
            'const a = 1;',
            '```',
            '',
            '```',
            'plain',
            '```',
            '```sh',
            'ls',
            '```',
        ].join('\n');
        expect(prepareMarkdown(source).markdown).toBe(
            [
                '```typescript',
                'const a = 1;',
                '```',
                '',
                '```plaintext',
                'plain',
                '```',
                '```shell',
                'ls',
                '```',
            ].join('\n'),
        );
    });

    it('drops fence metadata such as line highlights', () => {
        expect(
            prepareMarkdown('```ts {11}\nx\n```\n![a](/images/a.png)').markdown,
        ).toBe('```typescript\nx\n```\n\n@@image:a.png|a@@\n');
    });

    it("keeps languages it doesn't know", () => {
        expect(prepareMarkdown('```csharp\nx\n```').markdown).toBe(
            '```csharp\nx\n```',
        );
    });

    it('turns image lines into placeholder paragraphs and lists the files', () => {
        const source =
            'Text\n![Folder structure](/images/a.png)\n![Other](/images/b.png)\nMore';
        const { markdown, imageFiles } = prepareMarkdown(source);
        expect(imageFiles).toEqual(['a.png', 'b.png']);
        expect(markdown).toBe(
            'Text\n\n@@image:a.png|Folder structure@@\n\n\n@@image:b.png|Other@@\n\nMore',
        );
    });

    it('ignores image syntax inside code blocks', () => {
        const { imageFiles } = prepareMarkdown(
            '```md\n![x](/images/a.png)\n```',
        );
        expect(imageFiles).toEqual([]);
    });
});

describe('replaceImagePlaceholders', () => {
    it('swaps placeholder paragraphs for upload nodes, leaving other nodes alone', () => {
        const state = {
            root: {
                type: 'root',
                children: [
                    paragraph('Hello'),
                    paragraph('@@image:a.png|Alt@@'),
                ],
            },
        };
        const result = replaceImagePlaceholders(state, (file) =>
            file === 'a.png' ? 7 : -1,
        );
        expect(result.root.children?.[0]).toEqual(paragraph('Hello'));
        expect(result.root.children?.[1]).toMatchObject({
            type: 'upload',
            relationTo: 'media',
            value: 7,
            version: 3,
        });
    });
});

function paragraph(text: string) {
    return { type: 'paragraph', children: [{ type: 'text', text }] };
}
