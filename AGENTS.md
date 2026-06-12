<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Dev server
A dev server is usually already running on port 3000 (via the preview tooling). Before running `npm run dev`, check if port 3000 is already in use — don't start a second instance, it will just fail/exit after binding port 3001.
