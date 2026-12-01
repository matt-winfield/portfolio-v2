import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    images: {
        localPatterns: [{ pathname: '/api/media/file/**' }],
    },
    // Packages with Cloudflare Workers (workerd) specific code
    // Read more: https://opennext.js.org/cloudflare/howtos/workerd
    serverExternalPackages: ['jose', 'pg-cloudflare'],
    // There's no front end here: the CMS is the admin UI and the REST API
    redirects: async () => [
        { source: '/', destination: '/admin', permanent: false },
    ],
    webpack: (webpackConfig) => {
        webpackConfig.resolve.extensionAlias = {
            '.cjs': ['.cts', '.cjs'],
            '.js': ['.ts', '.tsx', '.js', '.jsx'],
            '.mjs': ['.mts', '.mjs'],
        };
        return webpackConfig;
    },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
