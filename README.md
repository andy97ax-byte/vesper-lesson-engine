# Vesper.ai — Lesson Engine

Interaktiv lektionsmotor (Schema v4.0). Konsumerar en JSON-lektion och renderar
en sekventiell scen-baserad upplevelse i lektionstemat "Pergament".

## Stack
Vite · React 18 · TypeScript · Tailwind · Framer Motion · KaTeX · Zustand · Zod · Supabase JS.

## Kom igång
```bash
npm install
npm run dev
```

## Struktur
Se `src/` — komponenter organiseras per fas (scenes/), per byggsten (transformation/, interaction/, vesper/, math/), plus delade lager (store/, lib/, schema/, hooks/).

## Testlektion
`src/data/MATE1A_K1_B1_L1.json` — "Förlängning och förkortning av bråk". Testprotokoll: se brief §9.
