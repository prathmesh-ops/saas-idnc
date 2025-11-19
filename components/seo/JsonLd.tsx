/**
 * JSON-LD Component
 * Renders structured data for SEO
 */

import React from 'react';
import type { JsonLdSchema } from '@/lib/jsonld';

interface JsonLdProps {
  schema: JsonLdSchema | JsonLdSchema[];
}

/**
 * Component to inject JSON-LD structured data into page head
 */
export function JsonLd({ schema }: JsonLdProps) {
  const schemaArray = Array.isArray(schema) ? schema : [schema];

  return (
    <>
      {schemaArray.map((schemaItem, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schemaItem),
          }}
        />
      ))}
    </>
  );
}

/**
 * Hook to generate JSON-LD script tags for server-side rendering
 */
export function useJsonLd(schema: JsonLdSchema | JsonLdSchema[]) {
  const schemaArray = Array.isArray(schema) ? schema : [schema];
  
  return schemaArray.map((schemaItem, index) => ({
    key: `jsonld-${index}`,
    type: 'application/ld+json',
    children: JSON.stringify(schemaItem),
  }));
}

export default JsonLd;
