# Prompt images

Store example/hero images here, organised by festival folder:

```
public/images/<festival-slug>/<site>.webp
```

Example: `public/images/diwali/diya-portrait.webp` → referenced as `/images/diwali/diya-portrait.webp` in a prompt's `exampleImageUrl`.

## Conventions
- Use **AVIF** if you want the smallest file size, otherwise **WebP** (best browser compatibility).
- One folder per festival. Slugs are shown in the admin dashboard.
- Preferred size for example images: roughly 800×1000–1200×1500 (4:5). For festival hero images: ~1400px wide.
- Keep filenames lowercase, dash-separated.

You can bulk-convert images with your own tool:
https://aloksystems.github.io/Tools/Image-Converter/
