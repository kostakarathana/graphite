# Graphic Canvas

Graphic Canvas turns a rough Canva-exported PNG into a polished image using OpenAI's `gpt-image-2` edit endpoint.

The intended workflow is simple:

1. Sketch a layout in Canva with rectangles, labels, and notes.
2. Export it as a PNG.
3. Upload it locally in this app.
4. Add a short creative brief and generate a finished design.

## Local Setup

```bash
npm install
cp .env.local.example .env.local
```

Add your API key to `.env.local`:

```bash
OPENAI_API_KEY=sk-...
```

Then run the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Notes

- The API key is read only on the server from `.env.local`.
- `gpt-image-2` may require OpenAI API organization verification and a supported usage tier.
- Start with `low` quality for fast drafts, then move to `medium` or `high` for final assets with small text or dense layouts.
- For best results, make placeholder labels explicit in Canva, such as `hero product photo here`, `headline: GRAND OPENING`, or `replace with warm cafe interior`.

