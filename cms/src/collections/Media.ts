import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';

export const Media: CollectionConfig = {
    slug: 'media',
    access: publicContent,
    fields: [{ name: 'alt', type: 'text', required: true }],
    upload: {
        // Workers have no sharp, so originals are stored without resizing or cropping
        crop: false,
        focalPoint: false,
    },
};
