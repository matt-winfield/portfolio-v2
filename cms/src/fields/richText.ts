import {
    BlocksFeature,
    CodeBlock,
    HeadingFeature,
    lexicalEditor,
    UploadFeature,
} from '@payloadcms/richtext-lexical';

/**
 * Languages for code blocks, keyed by the value stored in the document. Keys are Monaco language
 * IDs (the admin editor); the site maps them to its Shiki grammars.
 */
export const codeLanguages = {
    plaintext: 'Plain text',
    typescript: 'TypeScript',
    javascript: 'JavaScript',
    json: 'JSON',
    shell: 'Shell',
    css: 'CSS',
    html: 'HTML',
    yaml: 'YAML',
    sql: 'SQL',
    csharp: 'C#',
    markdown: 'Markdown',
};

/** The rich text editor used by every rich text field (article and project bodies). */
export const editor = lexicalEditor({
    features: ({ defaultFeatures }) => [
        ...defaultFeatures.filter(
            (feature) => feature.key !== 'heading' && feature.key !== 'upload',
        ),
        HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
        UploadFeature({ collections: { media: { fields: [] } } }),
        BlocksFeature({
            blocks: [
                CodeBlock({
                    languages: codeLanguages,
                    defaultLanguage: 'typescript',
                }),
            ],
        }),
    ],
});
