# Vesper.ai — Lesson Authoring Guide

**För:** Head of Research / Lektionsförfattare
**Version:** 1.0 (Schema v4.1, uppdaterad efter MATE1A_K1_B1_L1-iterationerna)
**Datum:** Maj 2026

Detta dokument beskriver hur man författar JSON-lektioner för Vespers lesson-engine. Det förutsätter att du har sett en lektion köras i motorn (referenslektion: `MATE1A_K1_B1_L1`).

---

## 0. 30-sekunders översikt

En lektion är en JSON-fil som motorn omvandlar till **18–20 sekventiella scener** fördelade på **7 faser**:

```
BRIEFING → TEORI → TRANSFORMATION → PRAKTIK → UPPGIFT → REFLEKTION → KLART
```

Varje fas har sin pedagogiska roll:

| Fas | Pedagogiskt syfte | Antal scener |
|---|---|---|
| **BRIEFING** | Hooka eleven med en konkret fråga | 1 |
| **TEORI** | Etablera koncept (text, visual, formel) | 3–5 |
| **TRANSFORMATION** | Steg-för-steg utveckling av en exemplaruppgift | 5–8 |
| **PRAKTIK** | Scaffoldad övning där eleven fyller i | 3–6 |
| **UPPGIFT** | Eleven löser självständigt, mastery mäts | 1 |
| **REFLEKTION** | Metakognitiv fråga, mastery_bonus | 1 |
| **KLART** | Sammanfattning, stjärnor, mastery per nivå | 1 |

---

## 1. Fyra grundregler för Vesper-lektioner

### 1.1. En sak i taget per scen
Varje scen tar över hela skärmen (max 100vh). Ingen scroll, ingen multi-task. Tvinga eleven att absorbera en pedagogisk enhet åt gången.

### 1.2. Sokratisk Vesper — aldrig hårdkodad feedback
**ALL** text som Vesper säger kommer från JSON. Motorn skriver aldrig egna meningar ("Bra jobbat!" är förbjudet). Detta gäller även vid:
- Misconceptions
- Hints
- Reflection-svar
- Walkthrough
- Default fallback

Det är ditt jobb som författare att skriva varje rad. Vesper ger **aldrig** rätt svar vid fel — bara en ledtråd eller en fråga.

### 1.3. Pre-solve vs post-solve pedagogik
| Verktyg | Får spoila svaret? | Tid |
|---|---|---|
| `hints` | Nej (sokratiska ledtrådar) | Pre-solve |
| `formula_link` | Nej (visar STRUKTUR, inte svar) | Pre-solve |
| `walkthrough` | Ja, hela uträkningen | Post-solve |
| `success_feedback` | Ja, refererar svaret | Post-solve |

Bryt inte mot detta. Lägg du svaret i ett pre-solve verktyg har du förstört pedagogiken.

### 1.4. Mastery per betygsnivå
Varje lektion definierar grader **E**, **C**, **A** med olika problem och svårighet. Eleven kan välja, byta upp/ner, och får mastery beräknad separat per nivå.

---

## 2. Topp-fält

```json
{
  "lesson_id": "MATE1A_K1_B1_L1",
  "subject": "matematik_1",
  "title": "Förlängning och förkortning av bråk",
  "knowledge_tags": ["algebraic_manipulation", "proportional_reasoning"],
  "course_weight": 1.0,
  "prerequisites": [],
  "revisited_in": ["MATE2A_K1_B1_L1"],

  "vesper_briefing": { ... },
  "theory_content": [ ... ],
  "interaction": { ... },
  "completion": { ... },
  "mastery_delta": { ... },
  "cross_subject_links": [ ... ]
}
```

**Namngivningskonvention för `lesson_id`:**
`{KURS}_{KAPITEL}_{BLOCK}_{LEKTION}` — t.ex. `MATE1A_K1_B1_L1` = Matematik 1A, Kapitel 1, Block 1, Lektion 1.

**`course_weight`:** Multiplikator i mastery-formeln. `1.0` = standard. Specialkurser kan vikta upp/ner.

**`knowledge_tags`:** Används av matchningsalgoritmer (samma tag → liknande kompetens). Välj från etablerad tag-lista, hitta inte på nya utan diskussion.

---

## 3. `vesper_briefing` — öppningsscenen

Stor Vesper-figur + en fråga som hookar eleven. Tonen: pizza-anekdot, vardagsexempel, något KONKRET.

```json
"vesper_briefing": {
  "pose": "reading",
  "text": "Om du skär en pizza i fyra bitar och äter två, eller skär den i åtta bitar och äter fyra — har du ätit mer pizza i det andra fallet?"
}
```

**Riktlinjer:**
- Max 2 meningar
- En öppen fråga utan rätt/fel
- Anknyt till elevens vardag
- Pose: `reading`, `thinking`, eller `math_connection`

---

## 4. `theory_content` — array av lärblock

Innehåller 4–6 block av olika typer. Renderas i ordning. Pipelinen grupperar dem automatiskt i faser:
- `text` / `visual` / `formula` → TEORI-fas
- `transformation` → TRANSFORMATION-fas
- `scaffolded_practice` → PRAKTIK-fas

### 4.1. `type: "text"` — Brödtext

```json
{
  "type": "text",
  "content": "Att förlänga eller förkorta ett bråk förändrar inte dess värde. Det förändrar bara hur det är uppdelat.",
  "vesper_cue": "Tänk på pizzan. Samma mängd, olika uppdelning.",
  "key_terms": ["SGD", "divisor"],
  "step_id": "text_intro"
}
```

**Fält:**
- `content` (krav) — Brödtext. Kan innehålla `$inline-matte$` (KaTeX) — t.ex. `"För att förkorta $\\frac{6}{9}$..."`
- `vesper_cue` (valfritt) — Kort kommentar från Vesper under texten
- `key_terms` (valfritt) — Lista över ord som ska markeras med saffran fetstil i texten
- `step_id` (krav) — Unik identifierare inom lektionen

**Författartips:**
- Håll content kort (3–4 meningar). Långa textstycken blir tråkiga.
- Använd `key_terms` för termer eleven ska lära sig — t.ex. `"SGD"`, `"divisor"`.
- `vesper_cue` ska tillföra något — undvik "Här är teorin." Säg snarare det INTUITIVA: "SGD är målet. Faktorlistning är verktyget."

### 4.2. `type: "visual"` — Visualisering

```json
{
  "type": "visual",
  "concept_id": "fraction_circle",
  "fractions": ["2/4", "4/8"],
  "caption": "Samma mängd — olika uppdelning",
  "show_labels": true,
  "vesper_cue": "Titta på cirklarna. Lika stor del är markerad i båda.",
  "step_id": "visual_pizza"
}
```

**Fält:**
- `concept_id` (krav) — Identifierar visualiseringstyp. Idag stödjs: `"fraction_circle"`. Fler kan läggas till.
- `fractions` (valfritt, för fraction_circle) — Lista bråk som tårtbitsdiagram
- `caption` — Italic-text under
- `show_labels` — Om bråken ska skrivas ut numeriskt under varje cirkel

**Vid behov av nya visualisering-typer:** Tala med engineering. Schema och rendering kräver kodändringar.

### 4.3. `type: "formula"` — Block-formel

```json
{
  "type": "formula",
  "latex": "\\frac{a}{b} = \\frac{a \\div c}{b \\div c} \\quad \\text{där } c = \\text{SGD}",
  "vesper_cue": "Täljare och nämnare delas med samma tal. Värdet ändras inte.",
  "step_id": "formula_rule"
}
```

**Fält:**
- `latex` (krav) — KaTeX-syntax. Visas i en upphöjd ruta i centrum.

**Tips:**
- En formel per scen. Ladda inte ned flera.
- Kommentera med `vesper_cue` — formeln själv talar inte.

### 4.4. `type: "transformation"` — Steg-för-steg

Detta är motorns mest komplexa block. Visar en kedja av matematiska steg.

```json
{
  "type": "transformation",
  "layout": "vertical",
  "caption": "Hur hittar du rätt tal att dela med?",
  "vesper_cue": "Varje steg har ett enda budskap.",
  "step_id": "transformation_main",
  "concept_check": { ... },
  "steps": [ ... ]
}
```

Var **steg** blir en egen scen. `concept_check` (om finns) blir den sista scenen i fasen — testar att eleven förstod helheten.

#### 4.4.1. Transformation step

```json
{
  "step_id": "step_factors_both",
  "caption": "Lista divisorer för 12 och 16",
  "predict_before_reveal": { ... },
  "fade_level": 1,
  "expression": {
    "latex": "\\begin{array}{rl} 12 & : 1, 2, 3, \\mathbf{\\textcolor{#E5A951}{4}}, 6, 12 \\end{array}",
    "terms": [{ "id": "common_factor", "latex": "4" }]
  },
  "highlights": [{ "target_id": "common_factor", "color": "saffron" }],
  "annotations": [
    { "text": "Båda har 4 gemensamt", "pointer_to": "common_factor", "position": "bottom" }
  ],
  "wrong_feedback": {
    "pose": "math_factor_list",
    "text": "Vi har just räknat ut SGD. Vad ska du dela båda med?"
  }
}
```

**Pedagogiska val per fält:**

- **`predict_before_reveal`** (valfritt) — Frågar eleven en kort fråga INNAN steget visas. Vid rätt svar fadear steget in efter 1200ms. Bra för att skapa "aha"-ögonblick.
- **`fade_level: 1`** (valfritt) — Eleven fyller i en `\square`-platshållare i latexen. Använd för "din tur"-moment där eleven praktiserar.
- **`highlights[].outline: "circle"`** — Lägger en saffran-ring runt hela uttrycket. Använd för slutsteg och SGD-värden.
- **`annotations`** — Etiketter ovanför/under uttrycket. `position: "top"` eller `"bottom"`.
- **`wrong_feedback`** (valfritt, ENDAST för fade_level-steg) — Vesper-bubbla vid fel svar. Sokratisk fråga, INTE svaret.

#### 4.4.2. `predict_before_reveal`

```json
"predict_before_reveal": {
  "prompt": "Innan vi listar — vilket av dessa tal delar INTE jämnt in i 12?",
  "options": [
    { "text": "4", "correct": false, "response": "4 delar jämnt in i 12. 12 ÷ 4 = 3." },
    { "text": "5", "correct": true,  "response": "Rätt. 12 ÷ 5 = 2,4 — inte ett heltal." },
    { "text": "6", "correct": false, "response": "6 delar jämnt in i 12. 12 ÷ 6 = 2." }
  ]
}
```

**Riktlinjer:**
- 2–4 alternativ (inte fler)
- Varje option har en `response` — Vesper läser upp denna oavsett rätt/fel
- Vid fel: Vesper förklarar vad eleven missade, INTE rätt svar
- Påverkar INTE mastery — bara gating för progress

#### 4.4.3. `concept_check` (sista delen av transformation-fasen)

```json
"concept_check": {
  "question": "Varför ändrar förkortning inte bråkets värde?",
  "pose": "math_checkpoint",
  "options": [
    {
      "text": "För att täljare och nämnare delas med samma tal — kvoten förblir densamma",
      "correct": true,
      "response": "Exakt. Det är proportionalitetsprincipen."
    },
    {
      "text": "För att bråket representerar samma punkt på tallinjen",
      "correct": false,
      "response": "Det stämmer att punkten är densamma — men förklaringen är att kvoten är oförändrad."
    }
  ]
}
```

**Pedagogisk roll:** Testar att eleven förstod VARFÖR, inte bara HUR. Påverkar INTE mastery.

### 4.5. `type: "scaffolded_practice"` — Övning med blanks

```json
{
  "type": "scaffolded_practice",
  "vesper_cue": "Nu provar du metoden — ett steg i taget.",
  "problem": "Förkorta $\\frac{6}{9}$ med SGD-metoden",
  "step_id": "scaffolded_main",
  "steps": [ ... ]
}
```

Varje step blir en egen scen i PRAKTIK-fasen.

#### Två renderlägen för scaffolded steps

**A) Plain-text med `__`:**
```json
{
  "expression": "6: 1, 2, __, 6",
  "blank": { "position": 2, "answer": "3" },
  "caption": "Lista divisorer för 6 — vad saknas?",
  "wrong_feedback": {
    "pose": "pointing",
    "text": "Vilket heltal mellan 2 och 6 går jämnt upp i 6?"
  }
}
```

**B) LaTeX med `\square`:**
```json
{
  "expression_latex": "\\frac{6}{9} = \\frac{6 \\div 3}{9 \\div 3} = \\frac{\\square}{\\square}",
  "blank": { "position": 0, "answer": "2/3" },
  "caption": "Räkna ut det förkortade bråket — skriv som t.ex. 1/2",
  "wrong_feedback": {
    "pose": "thinking",
    "text": "Räkna ut $6 \\div 3$ för täljaren och $9 \\div 3$ för nämnaren."
  }
}
```

**Smart svarssplittning:** Om `answer` innehåller `/` (t.ex. `"2/3"`) och uttrycket har flera `\square`, splittas svaret per `/` och varje del fyller en `\square` i ordning. Annars fylls alla med samma värde.

**När använda vilket läge:**
- Plain-text: divisor-listor, simpla räkneoperationer ("SGD(6,9) = __")
- LaTeX: när matematisk notation är central (bråk, exponenter, kvadratrötter)

---

## 5. `interaction` — UPPGIFT-fasen

Lektionens kärnögonblick. Här mäts mastery.

```json
"interaction": {
  "type": "calculation",
  "access_tier": "free",
  "default_grade": "E",
  "grade_variants": {
    "E": { ... },
    "C": { ... },
    "A": { ... }
  }
}
```

**`default_grade`** — Vad eleven landar på när de kommer till UPPGIFT första gången.
**`access_tier`** — `"free"` eller `"premium"`. Premium-nivåer kan gatekeepas av subscription.

### 5.1. Varje grade_variant

Alla 3 nivåer (E, C, A) bör finnas. Minst E är obligatorisk.

```json
"E": {
  "vesper_cue": "Nu är det din tur. Samma metod — men nya tal.",
  "problem": "Förkorta bråket $\\frac{8}{12}$ så långt som möjligt. Skriv svaret i bråkform.",
  "input_hint": "t.ex. 1/2",
  "input_symbols": ["/"],
  "practice_variants": [ ... ],
  "hints": [ ... ],
  "expected_answer": { ... },
  "formula_link": { ... },
  "walkthrough": { ... },
  "reflection_question": { ... },
  "level_up_prompt": { ... },
  "idle_trigger": { ... },
  "misconceptions": [ ... ],
  "default_fallback": { ... }
}
```

#### 5.1.1. `problem` — uppgiftstexten

Använd `$...$` för inline-matte: `"Förkorta $\\frac{8}{12}$ så långt som möjligt."`

Håll det enkelt och direkt. Inga "Här är en kul uppgift!" — bara frågan.

#### 5.1.2. `input_hint` — placeholder i input-fältet

**KRITISKT:** Får INTE vara samma som svaret. Visar bara formatet.

| Svar | Bra exempel | Dålig exempel |
|---|---|---|
| `2/3` | `t.ex. 1/2` | ~~`t.ex. 2/3`~~ |
| `3/4` | `t.ex. 5/7` | ~~`t.ex. 3/4`~~ |
| `a/b` | `t.ex. x/y` | ~~`t.ex. a/b`~~ |

#### 5.1.3. `input_symbols` — math-knappar (valfritt)

Lista över tecken som visas som klickbara knappar under input-fältet. Använd för tecken som är svåra att skriva på tangentbordet.

```json
"input_symbols": ["/", "^"]
```

| Tecken | När använda |
|---|---|
| `/` | Alla bråk-uppgifter |
| `^` | Exponenter (A-nivå algebra) |
| `√` | Kvadratrötter (framtida kapitel) |
| `·` | Multiplikationstecken |
| `≠` | Olikhet |
| `π` | Cirklar |

#### 5.1.4. `practice_variants` (valfritt) — alternativa problem

```json
"practice_variants": [
  {
    "problem": "Förkorta bråket $\\frac{6}{9}$ så långt som möjligt.",
    "expected_answer": { "value": "2/3", "regex_accept": "^2\\s*\\/\\s*3$" }
  }
]
```

Roterar mellan olika problem om eleven gör uppgiften flera gånger. Använd för rikare övning.

#### 5.1.5. `hints[]` — 3 sekventiella hints med mastery-kostnad

```json
"hints": [
  {
    "text": "Minns du SGD? Börja med att lista alla tal som delar jämnt in i 8.",
    "pose": "math_factor_list",
    "mastery_cost": 0.1
  },
  {
    "text": "8 är delbart med 1, 2, 4 och 8. Gör nu samma för 12.",
    "pose": "pointing",
    "mastery_cost": 0.2
  },
  {
    "text": "12 är delbart med 1, 2, 3, 4, 6 och 12. Vilket är det största gemensamma?",
    "pose": "listening",
    "mastery_cost": 0.3
  }
]
```

**Författarregler för hints:**
- **3 hints** alltid — inte fler, inte färre
- Sekventiell upplåsning: hint 2 är låst tills hint 1 avslöjats
- Kostnaden stiger: `0.1, 0.2, 0.3` — UI visar `-1, -2, -3`
- Hint 1: vagaste — peka mot RIKTNING ("Tänk på SGD")
- Hint 2: medel — ge MELLANSTEG ("Här är divisorerna för 8")
- Hint 3: starkaste — nästan svaret, men ändå en FRÅGA ("Vilket är det största gemensamma?")
- ALLA hints SOKRATISKA — aldrig "Svaret är 4"

#### 5.1.6. `expected_answer`

```json
"expected_answer": {
  "type": "exact_match",
  "value": "2/3",
  "regex_accept": "^2\\s*\\/\\s*3$",
  "success_feedback": {
    "pose": "math_discovery",
    "text": "SGD(8,12) = 4. Du delade täljare och nämnare med 4 och fick 2/3."
  }
}
```

**`regex_accept`:** JS-regex som matchar accepterade svar. `\\s*` mellan tecken tillåter mellanrum. Kom ihåg att escapa `/` som `\\/`.

**`success_feedback`:** Vespers gratulation. Får referera svaret. Använd för att FÖRSTÄRKA pedagogiken — säg VARFÖR det blev rätt, inte bara "Rätt!".

#### 5.1.7. `misconceptions[]` — klassificerade vanliga fel

```json
"misconceptions": [
  {
    "id": "MC1_ofullstandig",
    "regex_match": "^4\\s*\\/\\s*6$",
    "attempt_weight": 2,
    "feedback": {
      "pose": "pointing",
      "text": "Du delade med 2 — bra start. Men går det att förkorta ytterligare?"
    }
  }
]
```

**Författarregler:**
- **Förutse 2–4 vanliga fel** per nivå. Inte fler — då blir det brus.
- **Naming:** `MC{N}_{kort_beskrivning}` — t.ex. `MC1_ofullstandig`, `MC2_bara_namnaren`
- **`attempt_weight`:** Hur "tungt" felet är (1–3). Påverkar telemetri, inte spelmekanik direkt.
- **Feedback:** Sokratisk redirect — visa felaktigheten utan att avslöja svaret.
- **Vanliga fel-mönster att överväga:**
  - Räknesätt-fel (bara halva operationen)
  - Stannade-tidigt (förkortade lite men inte maximalt)
  - Format-fel (decimaltal istället för bråk)
  - Tecken-misstag

**Testa dina regex!** Skriv ut alla möjliga elev-input och säkerställ att de matchar rätt misconception (inte multipla).

#### 5.1.8. `default_fallback` — sista utvägen

```json
"default_fallback": {
  "pose": "math_factor_list",
  "text": "Lista alla tal som delar jämnt in i 8. Gör sedan samma för 12. Vilket är det största talet som finns på båda listorna?"
}
```

Triggas efter **2 oklassificerade fel** (svar som varken matchar regex_accept eller någon misconception). Sammanfattar hela approachen — den allra bredaste hinten.

#### 5.1.9. `formula_link` (valfritt, PRE-solve)

Visar abstrakt formel + samma formel applicerad på uppgiften. Ingen mastery-kostnad.

```json
"formula_link": {
  "formula_latex": "\\frac{a}{b} = \\frac{a \\div c}{b \\div c}",
  "your_latex": "\\frac{8}{12} = \\frac{8 \\div c}{12 \\div c}",
  "label": "där c = SGD(8, 12) — det tal du letar efter"
}
```

**KRITISKT:** `your_latex` får INTE innehålla svaret. Lämna en OKÄND (här: `c`) som eleven måste hitta.

**Bra för:** Lektioner där en explicit formel finns (geometri, fysik).
**Mindre bra för:** Algebraiska manipulationer utan tydlig "formel".

#### 5.1.10. `walkthrough` (valfritt, POST-solve)

Vesper "tänker högt" — visar hela uträkningen efter att eleven löst.

```json
"walkthrough": {
  "intro": "Så här hade jag tänkt mig uppgiften:",
  "steps": [
    {
      "narrative": "Jag listar alla tal som delar 8 jämnt:",
      "expression": "8: 1, 2, 4, 8"
    },
    {
      "narrative": "Sen alla som delar 12:",
      "expression": "12: 1, 2, 3, 4, 6, 12"
    },
    {
      "narrative": "Det största gemensamma talet är 4 — det är SGD.",
      "expression": "\\text{SGD}(8, 12) = 4"
    },
    {
      "narrative": "Jag delar täljare och nämnare med 4:",
      "expression": "\\frac{8}{12} = \\frac{8 \\div 4}{12 \\div 4} = \\frac{2}{3}"
    }
  ]
}
```

**Författarregler:**
- 3–5 steg är lagom
- `narrative` är Vespers röst — vardaglig, första person ("Jag listar...", "Jag ser att...")
- `expression` är valfritt per steg (vissa steg är bara prosa)
- Sista steget bör visa SLUTSVARET tydligt
- För A-nivå: glöm inte definitionsvillkor (`a ≠ 0`, `b ≠ 0`, osv.)

#### 5.1.11. `reflection_question` (visas i REFLEKTION-fasen)

```json
"reflection_question": {
  "pose": "math_checkpoint",
  "text": "Om bråket hade varit $\\frac{15}{20}$ istället — vad hade du gjort först?",
  "options": [
    {
      "id": "A",
      "text": "Listat divisorer för 15 och 20 och hittat SGD",
      "correct": true,
      "response": "Precis. SGD(15,20) = 5 och svaret hade blivit 3/4.",
      "pose": "math_discovery",
      "mastery_bonus": 0.2
    },
    {
      "id": "B",
      "text": "Delat täljaren med 5 och lämnat nämnaren",
      "correct": false,
      "response": "Täljare och nämnare måste delas med exakt samma tal.",
      "pose": "math_error_caught",
      "mastery_bonus": 0
    },
    {
      "id": "C",
      "text": "Delat med 2 eftersom båda talen är jämna",
      "correct": false,
      "response": "Det hade fungerat — men SGD är 5, inte 2. Målet är alltid det största gemensamma direkt.",
      "pose": "thinking",
      "mastery_bonus": 0.1
    }
  ]
}
```

**Designa reflection så här:**
- Metakognitiv fråga: "Om problemet vore annorlunda — hur hade DU tänkt?"
- 3 alternativ
- ETT helt rätt (`correct: true`, `mastery_bonus: 0.2`)
- ETT delvis rätt (felaktig metod men förståelse, `correct: false`, `mastery_bonus: 0.1`)
- ETT helt fel (vanligt missförstånd, `mastery_bonus: 0`)

Eleven låses till sitt FÖRSTA val. Den valda options `mastery_bonus` adderas till slutgiltig mastery.

#### 5.1.12. `level_up_prompt` (valfritt)

```json
"level_up_prompt": {
  "text": "Du satte den. Vill du testa med större tal på C-nivå?",
  "pose": "math_connection",
  "unlocks_grade": "C"
}
```

Visas efter eleven lyckats. Erbjuder nästa svårighetsnivå.

#### 5.1.13. `step_down_prompt` (valfritt, vanligast på A)

```json
"step_down_prompt": {
  "after_attempts": 2,
  "text": "A-nivån är krävande. Vill du gå tillbaka till C-nivån och bygga upp därifrån?",
  "pose": "listening",
  "returns_to_grade": "C"
}
```

Visas när eleven kämpat `after_attempts` gånger utan att lyckas. Erbjuder graceful nedgång.

#### 5.1.14. `idle_trigger` (valfritt)

```json
"idle_trigger": {
  "delay_seconds": 90,
  "text": "Fastnat? Lista vad 8 är delbart med — börja där.",
  "pose": "math_factor_list"
}
```

Triggas om eleven är idle (`delay_seconds` utan input). Vesper checker in.

---

## 6. `completion`

```json
"completion": {
  "pose": "math_connection",
  "vesper_text": "Du har nu ett verktyg för att förkorta vilket bråk som helst. SGD funkar varje gång.",
  "mastery_per_grade": true
}
```

Sista scenen. Stor Vesper-figur, lektionens "what you learned"-sammanfattning. Tre staplar (E/C/A) + stjärnrating.

---

## 7. `mastery_delta` — basvärden för mastery-formeln

**Identiska för alla lektioner just nu** (kan komma att differentieras per kurs):

```json
"mastery_delta": {
  "success_on_first_try": 1.0,
  "success_after_hint_1": 0.8,
  "success_after_hint_2": 0.6,
  "success_after_hint_3": 0.4,
  "success_after_misconception": 0.5,
  "reflection_bonus": 0.2,
  "failure": -0.2,
  "floor": 0.1
}
```

**Formel:**
```
final_mastery = max(floor, (base_from_outcome + reflection_bonus - sum(hint_costs)) * course_weight)
```

---

## 8. `cross_subject_links` (valfritt)

```json
"cross_subject_links": [
  {
    "subject": "fysik_1",
    "course": "Fysik 1",
    "lesson_id": "FYS1_K2_B1_L3",
    "one_line_hook": "Samma princip när du adderar sammansatta enheter som m/s och km/h.",
    "tag": "proportional_reasoning"
  }
]
```

Pekar mot relaterade lektioner i andra ämnen. Visas senare i KLART-scenen.

---

## 9. KaTeX-syntax cheatsheet

Alla `latex`-fält och `$...$`-block i text-fält renderas via KaTeX.

| Vad | Syntax | Resultat |
|---|---|---|
| Bråk | `\frac{a}{b}` | a/b stackat |
| Multiplikation | `a \cdot b` | a · b |
| Division | `a \div b` | a ÷ b |
| Exponent | `a^2` eller `a^{n+1}` | a² |
| Index | `a_1` | a₁ |
| Kvadratrot | `\sqrt{x}` | √x |
| Strykning | `\cancel{a}` | ɑ̸ (med streck) |
| Stack-linje | `\\` (i array/aligned) | radbryt |
| Aligned | `\begin{aligned} ... \end{aligned}` | flera rader |
| Array | `\begin{array}{rl} ... \end{array}` | kolumn-alignment |
| Inline text | `\text{ ord }` | ord (icke-italic) |
| Olika lika | `\neq` | ≠ |
| Mindre/större | `\leq`, `\geq` | ≤ ≥ |
| Pil | `\rightarrow` | → |
| Vinkelparenteser | `\langle x \rangle` | ⟨x⟩ |
| Underbrace | `\underbrace{ab}_{n \text{ gånger}}` | ab med text under |

### Specialmakros (Vesper-specifika)

| Makro | Vad det blir | När använda |
|---|---|---|
| `\saffron{x}` | x i accent-färgen | Markera ett tal/uttryck i flow |
| `\mossa{x}` | x i mossgrönt | Sekundär markering |

### LaTeX i JSON — escaping

JSON kräver att `\` skrivs som `\\`. Så LaTeX-koden `\frac{1}{2}` skrivs i JSON som `"\\frac{1}{2}"`.

För `\\` (LaTeX line break) i JSON: `"\\\\"`.

**Tips:** Testa LaTeX-syntax på [katex.org](https://katex.org) först (utan JSON-escaping). När det renderar rätt, escapa varje `\` till `\\` när du klistrar in i JSON.

---

## 10. Pose-vocabulary

Vespers kroppsspråk. Används i `pose`-fält överallt.

| Pose | När använda |
|---|---|
| `reading` | Inledande frågor (BRIEFING) |
| `thinking` | Frågor som kräver eftertanke |
| `pointing` | Pekar på något specifikt — t.ex. felaktigt svar |
| `listening` | Avvaktande, lyssnande — i hints, step_down |
| `math_checkpoint` | "Snabb kontroll"-läge — concept_check, reflection |
| `math_discovery` | "Aha!" — vid rätt svar, success_feedback |
| `math_error_caught` | Vid tydligt fel — misconceptions |
| `math_factor_list` | När hon räknar/listar — divisorer, faktorer |
| `math_building_blocks` | Konstruktiv förklaring — A-nivå algebra |
| `math_connection` | Kopplar ihop — completion, level_up |
| `success` | Allmän framgång |

**Författartips:** Pose-vokabulären växer. Om ingen passar, använd närmast och meddela engineering.

---

## 11. Pedagogiska principer — gör så här, inte så där

### Gör så här ✓

- **Sokratisk Vesper:** Ställ frågor, peka ut riktningar, men ge ALDRIG svaret vid fel.
- **Stigande hint-kostnad:** 0.1 → 0.2 → 0.3. Tvinga eleven att försöka först.
- **Förutse 2–4 misconceptions per nivå:** Hitta de vanligaste felen, inte alla möjliga.
- **Pre-solve = strukturhjälp, post-solve = full lösning:** Tydlig pedagogisk gräns.
- **Pizza-anekdoten i briefing:** En konkret, vardaglig hook.
- **Olika exempel än svaret:** `t.ex. 1/2` när svaret är `2/3`.
- **Reflektionsfrågor som metakognitiva:** "Hur hade DU tänkt om problemet var X?" inte "vilket var SGD?"
- **A-nivå glöm inte definitionsvillkor:** `a ≠ 0`, etc.

### Gör inte så här ✗

- ~~"Bra jobbat! Du svarade rätt!"~~ → Hårdkodad feedback, FÖRBJUDET. Lägg ALL text i JSON.
- ~~`input_hint: "t.ex. 2/3"` när svaret är `2/3`~~ → Spoiler i exempel.
- ~~`your_latex: "\\frac{8 \\div 4}{12 \\div 4} = \\frac{2}{3}"` i formula_link~~ → Spoiler i pre-solve verktyg.
- ~~10 misconceptions per nivå~~ → För många — fokus försvinner. Max 4.
- ~~Hint 1 ger nästan svaret, hint 3 är bara "tänk efter"~~ → Inverterad ordning. Hint 1 mildast, hint 3 starkast.
- ~~"Svaret är 4."~~ i misconception-feedback → Aldrig svaret. Bara redirect.
- ~~Långa textstycken i TEORI-block~~ → Max 4 meningar. Bryt upp i flera scener.

---

## 12. Vanliga fallgropar

### 12.1. JSON-syntax
- Glömt komma mellan fält → JSON parse-fel
- `\` i LaTeX inte escapat som `\\` → ogiltigt JSON
- `\\` i LaTeX (line break) ska bli `\\\\` i JSON

### 12.2. Regex-fallgropar
- `^4$` matchar BARA `4`. `^4/6$` matchar `4/6` exakt.
- `\s*` mellan tecken tillåter mellanrum. **Använd alltid** i `regex_accept`: `^2\\s*\\/\\s*3$`.
- Två misconception-regex som överlappar → första träffen vinner. **Testa alla möjliga svar mot alla regex.**

### 12.3. Pedagogiska fallgropar
- För många scener → eleven tröttnar
- För få scener → ingen progression
- Saknad `wrong_feedback` på fade_level → eleven står utan ledning vid fel
- `walkthrough` som hoppar över ett kritiskt steg
- Misconception-feedback som låter dömande (`"Fel."`) → använd mildt nyfiket språk
- Reflection-frågans tre alternativ alla "uppenbart fel" eller alla "uppenbart rätt" → ingen pedagogisk spänning

### 12.4. Tekniska gränser
- LaTeX-fel renderar som röd text → testa i KaTeX live editor först
- Pose-fält accepterar valfri sträng — felstavat namn ger default-avatar (men inget krasch)
- `expression` ELLER `expression_latex` på scaffolded steg — bara EN av dem per steg

---

## 13. Checklist innan publicering

Innan en lektion mergas:

### Struktur
- [ ] `lesson_id` följer konvention `{KURS}_{KAPITEL}_{BLOCK}_{LEKTION}`
- [ ] `subject` och `knowledge_tags` matchar etablerad vokabulär
- [ ] `course_weight` är satt (`1.0` standard)
- [ ] `vesper_briefing` har max 2 meningar, hookar konkret
- [ ] 3–5 TEORI-block (text/visual/formula)
- [ ] 1 `transformation`-block med 4–7 steg + ev. `concept_check`
- [ ] 1 `scaffolded_practice`-block med 3–6 steg
- [ ] Alla 3 grade_variants (E, C, A) definierade

### Per grade_variant
- [ ] `problem` skrivet med `$...$` för inline-matte
- [ ] `input_hint` är ett exempel ≠ svaret
- [ ] `input_symbols` listar de tecken eleven behöver
- [ ] 3 `hints[]` med stigande kostnad 0.1, 0.2, 0.3
- [ ] `expected_answer.regex_accept` testad mot förväntat svar (inkl. whitespace-varianter)
- [ ] 2–4 `misconceptions[]` med distinkta `id` och `regex_match`
- [ ] `default_fallback` finns
- [ ] `success_feedback` förklarar VARFÖR det blev rätt
- [ ] `reflection_question` med 3 alternativ varav 1 rätt + 1 delvis + 1 fel
- [ ] `walkthrough` finns (3–5 steg)
- [ ] `formula_link` (om relevant för uppgiften)
- [ ] `level_up_prompt` (utom på A)
- [ ] `step_down_prompt` (rekommenderat på A)

### Pedagogiskt
- [ ] Ingen Vesper-text avslöjar rätt svar vid fel
- [ ] Ingen `input_hint` matchar svaret
- [ ] Pre-solve verktyg (`formula_link`, `hints`) ger INTE svaret
- [ ] Alla `misconceptions[i].regex_match` testade — överlappar inte
- [ ] LaTeX testat i [katex.org](https://katex.org) innan escapat till JSON
- [ ] Eleven kan stega genom hela lektionen utan att fastna med valid input

### Tekniskt
- [ ] JSON validerar via `npm run verify:schema`
- [ ] Scen-pipeline ger förväntat antal scener via `npm run verify:pipeline`
- [ ] Lektionen renderar utan KaTeX-fel (testa i webbläsaren)

---

## 14. Bilaga: Komplett minimal lektionsmall

```jsonc
{
  "lesson_id": "MATE1A_K1_B1_L2",
  "subject": "matematik_1",
  "title": "...",
  "knowledge_tags": ["..."],
  "course_weight": 1.0,
  "prerequisites": [],
  "revisited_in": [],

  "vesper_briefing": {
    "pose": "reading",
    "text": "..."
  },

  "theory_content": [
    { "type": "text", "content": "...", "step_id": "text_1" },
    { "type": "visual", "concept_id": "...", "step_id": "visual_1" },
    { "type": "formula", "latex": "...", "step_id": "formula_1" },
    {
      "type": "transformation",
      "layout": "vertical",
      "step_id": "transformation_main",
      "concept_check": { "question": "...", "pose": "math_checkpoint", "options": [...] },
      "steps": [
        { "step_id": "s1", "expression": { "latex": "..." } }
      ]
    },
    {
      "type": "scaffolded_practice",
      "problem": "...",
      "step_id": "scaffolded_main",
      "steps": [
        { "expression": "...", "blank": { "position": 0, "answer": "..." } }
      ]
    }
  ],

  "interaction": {
    "type": "calculation",
    "access_tier": "free",
    "default_grade": "E",
    "grade_variants": {
      "E": {
        "vesper_cue": "...",
        "problem": "...",
        "input_hint": "t.ex. ...",
        "input_symbols": ["/"],
        "hints": [
          { "text": "...", "pose": "math_factor_list", "mastery_cost": 0.1 },
          { "text": "...", "pose": "pointing", "mastery_cost": 0.2 },
          { "text": "...", "pose": "listening", "mastery_cost": 0.3 }
        ],
        "expected_answer": {
          "type": "exact_match",
          "value": "...",
          "regex_accept": "^...$",
          "success_feedback": { "pose": "math_discovery", "text": "..." }
        },
        "reflection_question": {
          "pose": "math_checkpoint",
          "text": "...",
          "options": [
            { "id": "A", "text": "...", "correct": true, "response": "...", "pose": "math_discovery", "mastery_bonus": 0.2 },
            { "id": "B", "text": "...", "correct": false, "response": "...", "pose": "math_error_caught", "mastery_bonus": 0 },
            { "id": "C", "text": "...", "correct": false, "response": "...", "pose": "thinking", "mastery_bonus": 0.1 }
          ]
        },
        "walkthrough": {
          "intro": "Så här hade jag tänkt mig uppgiften:",
          "steps": [
            { "narrative": "...", "expression": "..." }
          ]
        },
        "misconceptions": [
          {
            "id": "MC1_...",
            "regex_match": "^...$",
            "attempt_weight": 2,
            "feedback": { "pose": "pointing", "text": "..." }
          }
        ],
        "default_fallback": { "pose": "math_factor_list", "text": "..." }
      },
      "C": { /* samma struktur */ },
      "A": { /* samma struktur */ }
    }
  },

  "completion": {
    "pose": "math_connection",
    "vesper_text": "...",
    "mastery_per_grade": true
  },

  "mastery_delta": {
    "success_on_first_try": 1.0,
    "success_after_hint_1": 0.8,
    "success_after_hint_2": 0.6,
    "success_after_hint_3": 0.4,
    "success_after_misconception": 0.5,
    "reflection_bonus": 0.2,
    "failure": -0.2,
    "floor": 0.1
  },

  "cross_subject_links": []
}
```

---

## 15. Referensimplementation

`src/data/MATE1A_K1_B1_L1.json` är den auktoritativa referenslektionen. Studera den när det är oklart hur ett fält ska användas i praktiken.

Engagera engineering om:
- Nytt visualiseringskoncept behövs (`concept_id`)
- Nytt fält som inte finns i schemat behövs
- Pose-vokabulären behöver utökas
- Frågor om matcher-beteende eller mastery-formel

---

*Slut på guide.*
