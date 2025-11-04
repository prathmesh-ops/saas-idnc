# Meta Tags and Favicon Setup

This document explains the favicon and meta image configuration for the SaaS IDNC application.

## Files Location

Static assets are located in the `public` folder at the root of the project:

```
saas-idnc/
├── public/
│   ├── favicon.ico    # Browser favicon
│   └── logo.png       # Open Graph/Twitter meta image
```

## Favicon Configuration

The favicon is configured in `app/layout.tsx` with multiple formats for better browser compatibility:

```typescript
icons: {
  icon: "/favicon.ico",        // Standard favicon
  shortcut: "/favicon.ico",    // Shortcut icon
  apple: "/favicon.ico",       // Apple touch icon
}
```

### Browser Support

- **Chrome/Edge**: Uses `icon`
- **Safari**: Uses `apple` for touch icon
- **Firefox**: Uses `shortcut`

## Open Graph Meta Tags

Open Graph tags are used when sharing links on social media platforms like Facebook, LinkedIn, and Slack:

```typescript
openGraph: {
  title: "SaaS IDNC - Multi-Tenant Platform",
  description: "Built with Next.js, TypeScript, Tailwind CSS, and Redux",
  images: [
    {
      url: "/logo.png",
      width: 1200,
      height: 630,
      alt: "SaaS IDNC Platform",
    },
  ],
  type: "website",
}
```

### Recommended Image Dimensions

- **Width**: 1200px
- **Height**: 630px
- **Aspect Ratio**: 1.91:1
- **Format**: PNG, JPG, or WebP

## Twitter Card Meta Tags

Twitter cards provide rich previews when links are shared on Twitter/X:

```typescript
twitter: {
  card: "summary_large_image",
  title: "SaaS IDNC - Multi-Tenant Platform",
  description: "Built with Next.js, TypeScript, Tailwind CSS, and Redux",
  images: ["/logo.png"],
}
```

### Card Types

- **summary_large_image**: Large image preview (used here)
- **summary**: Small square image
- **app**: Mobile app card
- **player**: Video/audio player card

## How It Works

### Next.js Metadata API

Next.js 13+ uses the Metadata API to generate meta tags automatically:

1. Define metadata in `layout.tsx` or `page.tsx`
2. Next.js generates the appropriate HTML meta tags
3. Tags are included in the `<head>` section

### Generated HTML

The configuration above generates the following HTML:

```html
<head>
  <!-- Favicon -->
  <link rel="icon" href="/favicon.ico" />
  <link rel="shortcut icon" href="/favicon.ico" />
  <link rel="apple-touch-icon" href="/favicon.ico" />
  
  <!-- Open Graph -->
  <meta property="og:title" content="SaaS IDNC - Multi-Tenant Platform" />
  <meta property="og:description" content="Built with Next.js, TypeScript, Tailwind CSS, and Redux" />
  <meta property="og:image" content="/logo.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="SaaS IDNC Platform" />
  <meta property="og:type" content="website" />
  
  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="SaaS IDNC - Multi-Tenant Platform" />
  <meta name="twitter:description" content="Built with Next.js, TypeScript, Tailwind CSS, and Redux" />
  <meta name="twitter:image" content="/logo.png" />
</head>
```

## Testing

### Test Favicon

1. Open your app in a browser
2. Check the browser tab for the favicon
3. Bookmark the page to see the favicon in bookmarks

### Test Open Graph Tags

Use these tools to validate your Open Graph tags:

1. **Facebook Sharing Debugger**: https://developers.facebook.com/tools/debug/
2. **LinkedIn Post Inspector**: https://www.linkedin.com/post-inspector/
3. **Open Graph Preview**: https://www.opengraph.xyz/

### Test Twitter Cards

Use Twitter's Card Validator:
- https://cards-dev.twitter.com/validator

## Customization

### Update Favicon

1. Replace `public/favicon.ico` with your new favicon
2. Recommended size: 32x32px or 16x16px
3. Format: ICO, PNG, or SVG

### Update Meta Image

1. Replace `public/logo.png` with your new image
2. Recommended size: 1200x630px
3. Format: PNG or JPG
4. Keep file size under 5MB

### Update Meta Content

Edit the metadata object in `app/layout.tsx`:

```typescript
export const metadata: Metadata = {
  title: "Your App Title",
  description: "Your app description",
  // ... update other fields
};
```

## Dynamic Meta Tags

For page-specific meta tags, add metadata to individual pages:

```typescript
// app/admin/dashboard/page.tsx
export const metadata: Metadata = {
  title: "Dashboard - SaaS IDNC",
  description: "Admin dashboard for managing organizations",
};
```

## Best Practices

1. **Favicon**:
   - Use simple, recognizable design
   - Ensure it's visible at small sizes
   - Test on light and dark backgrounds

2. **Meta Images**:
   - Use high-quality images
   - Include text overlay for context
   - Avoid small text (hard to read in previews)
   - Test on different platforms

3. **Descriptions**:
   - Keep under 160 characters
   - Include relevant keywords
   - Make it compelling and clear

4. **Titles**:
   - Keep under 60 characters
   - Include brand name
   - Be descriptive and unique

## File Structure

```
saas-idnc/
├── app/
│   └── layout.tsx          # Metadata configuration
├── public/
│   ├── favicon.ico         # Favicon (32x32 or 16x16)
│   └── logo.png           # OG image (1200x630)
└── META_TAGS_SETUP.md     # This documentation
```

## Additional Resources

- [Next.js Metadata API](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [Open Graph Protocol](https://ogp.me/)
- [Twitter Card Documentation](https://developer.twitter.com/en/docs/twitter-for-websites/cards/overview/abouts-cards)
- [Favicon Generator](https://favicon.io/)
- [OG Image Generator](https://www.opengraph.xyz/)

## Troubleshooting

### Favicon Not Showing

1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh (Ctrl+F5)
3. Check file exists at `/public/favicon.ico`
4. Verify file permissions

### Meta Image Not Loading

1. Check file size (should be under 5MB)
2. Verify image dimensions (1200x630 recommended)
3. Use absolute URL for external testing
4. Clear social media cache using validators

### Changes Not Reflecting

1. Rebuild the Next.js app: `npm run build`
2. Restart development server: `npm run dev`
3. Clear browser cache
4. Use social media validators to refresh cache

---

**Last Updated**: November 2024
