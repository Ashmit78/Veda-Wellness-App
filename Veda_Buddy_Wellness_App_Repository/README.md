# Veda — Be Bodywise Personal Wellness Companion

A React + TypeScript + Vite + Tailwind CSS + Vercel Serverless wellness companion web application built exclusively for **Be Bodywise**.

## Key Features
- **Safety-First Onboarding:** Mandatory Age (16–80), Gender-first branching, conditional Pregnancy/Nursing screening (only shown for females), multi-select concerns, and tailored check-in questions.
- **Decluttered 3-Step Bio Lab:** Friendly visual diagrams pairing plain-English labels with biological terms underneath, ELI5 explanations, 1–2 matched Be Bodywise picks (with automatic pregnancy-safe filtering), and a scientifically grounded 3-step daily routine.
- **Live Embedded AI ("Consult Veda"):** Serverless Gemini integration (`/api/veda.ts`) with full multi-turn context, automatic fast-model routing, and server/client timeouts.
- **Anti-Cheat Step Counter & Coin Vault:** Zero-subscription real verification via Live GPS Walk (12.6 km/h speed cap), Phone Accelerometer gait detection, and SHA-256 deduplicated `.gpx` / Apple Health `.xml` imports.

## Local Setup & Deploy
```bash
npm install
npm run dev
```

Set `GEMINI_API_KEY` in your Vercel Project Environment Variables and deploy:
```bash
npm run build
npx vercel --prod
```

## Single-File Code Reference
`FULL_REPOSITORY_COMPILED.txt` inside this archive contains every source file concatenated in one readable file for quick code review or submission.
