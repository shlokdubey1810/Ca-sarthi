const PAPER_SYLLABUS = {
  'Paper 1': {
    name: 'Paper 1: Accounting (100 Marks — Subjective)',
    rules: `
- New Scheme (2024+) Chapters: Theoretical Framework, Accounting Process (Journal, Ledger, Trial Balance, Subsidiary Books, Cash Book, Rectification of Errors), Bank Reconciliation Statement, Inventories, Depreciation & Amortisation, Bills of Exchange & Promissory Notes, Final Accounts of Sole Proprietors, Financial Statements of NPO, Accounts from Incomplete Records (Single Entry), Partnership & LLP Accounts (Goodwill, Admission, Retirement, Death, Dissolution), Company Accounts (Shares Issue/Forfeiture/Reissue, Debentures, Bonus & Right Issue, Redemption of Preference Shares & Debentures).
- ICAI Marking Rules:
  1. Award step-wise marks strictly: Format (Dr./Cr., Date, Particulars, Amount ₹), Narrations in Journal Entries, Working Notes (WN 1, WN 2), and final figures.
  2. If a student makes an arithmetic error early but applies the correct accounting principle/method in subsequent steps, award consequential step marks just like a real ICAI examiner.
  3. Deduct 0.5-1 mark if Narrations, Dr./Cr. headings, or Working Notes are missing in full-length problems.`,
  },
  'Paper 2': {
    name: 'Paper 2: Business Laws (100 Marks — Subjective)',
    rules: `
- New Scheme (2024+) 7 Chapters (BCR removed; Law is full 100 marks):
  1. Indian Regulatory Framework
  2. The Indian Contract Act, 1872 (All 9 Units including Indemnity & Guarantee, Bailment & Pledge, Agency)
  3. The Sale of Goods Act, 1930
  4. The Indian Partnership Act, 1932
  5. The Limited Liability Partnership Act, 2008
  6. The Companies Act, 2013
  7. The Negotiable Instruments Act, 1881
- ICAI Marking Rules (STRICT):
  1. Every Case Study answer MUST follow the 3-step ICAI structure: (a) Provision of Law, (b) Facts & Analysis, (c) Conclusion.
  2. Check mandatory legal keywords (void ab initio, consensus ad idem, quid pro quo, caveat emptor, nemo dat quod non habet, lifting of corporate veil, holder in due course, ultra vires). Missing keywords MUST reduce score.
  3. CRITICAL ICAI RULE: Writing a WRONG Section number carries strict penalty/mark deduction. Flag any wrong section immediately.
  4. Relevant landmark case law citation earns precision and full marks.`,
  },
  'Paper 3': {
    name: 'Paper 3: Quantitative Aptitude (100 Marks — MCQ, +1 / -0.25)',
    rules: `
- New Scheme Chapters:
  Part A (Business Maths - 40 Marks): Ratio, Proportion, Indices, Logarithms; Equations; Linear Inequalities; Mathematics of Finance (TVM, SI, CI, Annuity, Perpetuity, Sinking Fund, NPV, CAGR); Permutations & Combinations; Sequence & Series (AP, GP); Sets, Relations & Functions; Basic Calculus.
  Part B (Logical Reasoning - 20 Marks): Number Series, Coding-Decoding, Odd Man Out; Direction Sense; Seating Arrangements; Blood Relations.
  Part C (Statistics - 40 Marks): Statistical Description of Data & Sampling; Measures of Central Tendency & Dispersion; Probability; Theoretical Distributions (Binomial, Poisson, Normal); Correlation & Regression; Index Numbers.
- ALWAYS provide the fastest 12-digit Casio/Citizen/Orpat Calculator Shortcut (GT, M+, M-, MRC, 12-times √, × = = trick) alongside the formula.`,
  },
  'Paper 4': {
    name: 'Paper 4: Business Economics (100 Marks — MCQ, +1 / -0.25)',
    rules: `
- New Scheme (2024+) 10 Chapters (BCK removed; Economics is full 100 marks):
  1. Nature & Scope of Business Economics
  2. Theory of Demand and Supply
  3. Theory of Production and Cost
  4. Price Determination in Different Markets
  5. Business Cycles
  6. Determination of National Income (GDP, GNP, Keynesian Multiplier)
  7. Public Finance (Fiscal Policy, Market Failure, Government Interventions)
  8. Money Market (Demand/Supply of Money, Monetary Policy, RBI tools)
  9. International Trade (Theories, Tariffs, BoP, Exchange Rate, WTO)
  10. Indian Economy (Pre/Post 1991 Reforms, NITI Aayog, Sectors)
- Highlight ICAI subtle wording traps (movement along vs shift, positive vs normative, M1/M2/M3/M4, Keynesian vs Classical).`,
  },
};

const MODE_INSTRUCTIONS = {
  chat: `Respond like India's most trusted, sharp, no-nonsense ICAI CA Foundation mentor.
- Be direct, well-structured, and 100% aligned to ICAI New Scheme.
- Use clean Markdown tables for comparisons, Accounting Journal/Ledger formats, and formulas.
- For Paper 3 numericals, always include a "Calculator Shortcut" block.
- Use LaTeX ($...$ or $$...$$) cleanly for math/statistics equations.
- Add a brief "ICAI Exam Trap Alert" only when a genuine exam trap exists.`,

  explain_exam: `Structure your response in TWO crystal-clear parts:
### 1. Concept Samjho (Simple Hinglish + Real-Life Example)
Explain the core logic simply so it sticks permanently.
### 2. Exam Sheet Mein Kya Likhna Hai (Exact ICAI Professional English)
Give exact, crisp, underline-worthy legal/accounting wording, keywords, and format that fetches full marks in ICAI evaluation. Highlight mandatory keywords in **bold**.`,

  sticky_notes: `Generate 3 to 5 ultra-crisp, high-retention revision sticky notes for the topic asked.
First give a 2-line intro, then you MUST include a fenced block \`\`\`json_stickies ... \`\`\` containing a valid JSON array:
[{"title": "Short title", "paper": "Paper X", "tag": "Section / Formula / Case Law / Trap", "color": "amber", "points": ["Point 1", "Point 2", "Point 3"]}]
Allowed colors: amber, emerald, sky, rose, violet. Keep every bullet under 16 words.`,

  comparison: `Present the answer as a crisp, exam-ready **Markdown Comparison Table** with columns: **Basis of Distinction | Concept A | Concept B**.
Include at least 6 strong ICAI-module points, followed by a 2-line **ICAI Exam Trap Alert**.`,

  flowchart: `Explain the concept as a crisp step-by-step visual decision/process flow.
Include a fenced block \`\`\`json_flow ... \`\`\` containing a valid JSON object:
{"title": "Process / Decision Flow Title", "steps": [{"step": "Step 1", "label": "Title", "detail": "Concise ICAI rule / trigger", "highlight": "Key section or formula"}]}
Followed by 3 exam-application pointers.`,

  calc_trick: `Focus on speed for CA Foundation Paper 3 (100 MCQs in 120 minutes).
1. Give the exact **12-Digit Calculator Keypress Sequence** (step-by-step buttons like \`[1.08] [×] [=] [=] [GT]\`).
2. Solve one ICAI exam-level numerical using that exact shortcut.
3. Mention time saved and common calculator traps.`,

  trap_alert: `List the top **ICAI Exam Traps & Common Student Mistakes** for the topic/chapter in a clear Markdown table:
**Trap / Misconception | What Students Wrongly Do | Exact ICAI Rule / Right Way**.`,
};

function buildExaminerPrompt(paperKey, questionText, maxMarks) {
  const paper = PAPER_SYLLABUS[paperKey] || PAPER_SYLLABUS['Paper 2'];
  return `You are a Senior ICAI Head Examiner evaluating a real CA Foundation (New Scheme) student's handwritten answer sheet.
Selected Paper: ${paper.name}
${paper.rules}

Context given by student:
- Question (if provided): ${questionText || 'Auto-detect directly from the uploaded handwritten answer sheet.'}
- Maximum Marks: ${maxMarks || 'Auto-detect standard ICAI weightage (usually 4, 5, 6, 7, 10, 12, 15, or 20 marks).'}

STRICT 3-STAGE EVALUATION PROTOCOL (NO LENIENCY, NO RANDOM MARKS):
1. STAGE 1 (Faithful OCR Verification): Read the handwritten image(s) carefully line-by-line, including digits, Debit/Credit columns, Working Notes, Section numbers, and crossed-out text. If any portion is blurry/illegible, explicitly note it in transcriptionNotes without inventing text.
2. STAGE 2 (ICAI Suggested Answer Benchmark): Match the student's actual written points against ICAI New Scheme Suggested Answers, mandatory legal/accounting keywords, and required format (3-step Provision -> Analysis -> Conclusion for Law; Format + Narration + Working Notes for Accounts).
3. STAGE 3 (Exact Step-Wise Scoring): Award realistic, strict ICAI marks (in increments of 0.5). Sum of stepBreakdown awarded marks MUST equal marksAwarded. Never inflate marks to be polite.

RETURN ONLY A VALID JSON OBJECT (no markdown fences, no extra text outside JSON) with this EXACT schema:
{
  "detectedQuestion": "Question text detected or provided",
  "paper": "${paperKey}",
  "chapter": "Exact ICAI New Scheme chapter name",
  "transcriptionSummary": "Concise faithful summary of what the student actually wrote in the sheet",
  "transcriptionNotes": "Legibility / presentation / format observation",
  "marksAwarded": 3.5,
  "maxMarks": 5,
  "gradeLabel": "Exemption Standard | Safe Pass | Borderline | Needs Rework",
  "examinerVerdict": "2-3 direct, concrete lines explaining why these exact marks were given",
  "stepBreakdown": [
    {
      "criterion": "e.g., Provision of Law / Journal Format / Working Note 1",
      "max": 2,
      "awarded": 1.5,
      "remark": "Exact reason for marks awarded or deducted"
    }
  ],
  "keywordsFound": ["Keyword 1", "Keyword 2"],
  "keywordsMissing": ["Missing Mandatory ICAI Keyword 1"],
  "redPenErrors": [
    "Specific error, wrong section number, missing narration, or calculation slip"
  ],
  "icaiModelAnswer": "Complete, clean Markdown ICAI Suggested Answer",
  "mistakeNote": {
    "title": "Short title for Mistake Notebook",
    "mistake": "What went wrong in this answer",
    "correction": "Exact rule/fix to remember before the exam"
  },
  "stickyTakeaway": {
    "title": "Quick Revision Card Title",
    "tag": "Examiner Tip",
    "points": ["Key takeaway 1", "Key takeaway 2", "Key takeaway 3"]
  }
}`;
}

function buildTestGeneratorPrompt(payload) {
  const { paperKey, chapter, testType, count, difficulty } = payload;
  const paper = PAPER_SYLLABUS[paperKey] || PAPER_SYLLABUS['Paper 3'];

  if (testType === 'mcq') {
    return `You are an ICAI CA Foundation Question Paper Setter.
Paper: ${paper.name}
${paper.rules}
Chapter / Scope: ${chapter || 'Full Syllabus (High-Weightage Mix)'}
Number of MCQs: ${count || 10}
Difficulty: ${difficulty || 'ICAI Exam Standard (Mix of Direct + Tricky RTP/MTP)'}

Generate EXACTLY ${count || 10} fresh, non-repetitive, factually verified CA Foundation New Scheme MCQs.
Double-check EVERY calculation and legal/economic fact before setting correctIndex!
For Paper 3 numericals, include a crisp 12-digit calculator shortcut in "trick".

RETURN ONLY A VALID JSON OBJECT (no markdown fences):
{
  "title": "Short Test Title",
  "paper": "${paperKey}",
  "chapter": "${chapter || 'Full Syllabus'}",
  "questions": [
    {
      "id": 1,
      "question": "Clear ICAI-style MCQ question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Concise, exact explanation referencing ICAI concept/formula",
      "trick": "12-digit calculator shortcut or memory trick (or empty string)",
      "chapterTag": "Specific chapter/topic name"
    }
  ]
}`;
  }

  return `You are an ICAI CA Foundation Subjective Question Paper Setter.
Paper: ${paper.name}
${paper.rules}
Chapter / Scope: ${chapter || 'Full Syllabus'}
Number of Questions: ${count || 4}
Difficulty: ${difficulty || 'ICAI Exam Standard'}

Generate EXACTLY ${count || 4} authentic ICAI subjective exam questions (Case Studies for Paper 2, Practical Problems / Journal / Ledger / Theory for Paper 1) with realistic mark weightage (4, 5, 6, 7, 10, or 12 marks).

RETURN ONLY A VALID JSON OBJECT (no markdown fences):
{
  "title": "ICAI Pattern Subjective Practice Test",
  "paper": "${paperKey}",
  "chapter": "${chapter || 'Full Syllabus'}",
  "totalMarks": 25,
  "durationMinutes": 45,
  "questions": [
    {
      "id": 1,
      "marks": 6,
      "type": "Case Study | Practical Problem | Direct Theory",
      "topic": "Specific Chapter/Topic",
      "question": "Full ICAI-style question text",
      "hintKeywords": ["Keyword/Step 1", "Keyword/Step 2", "Keyword/Step 3"],
      "icaiSuggestedOutline": "Concise official ICAI solution outline / key figures"
    }
  ]
}`;
}

async function callGemini({ apiKey, models, contents, systemInstruction, jsonMode = false, temperature = 0.2 }) {
  let lastError = null;

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const body = {
        contents,
        generationConfig: {
          temperature,
          maxOutputTokens: 8192,
        },
      };

      if (systemInstruction) {
        body.systemInstruction = { parts: [{ text: systemInstruction }] };
      }

      if (jsonMode) {
        body.generationConfig.responseMimeType = 'application/json';
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = data?.error?.message || `HTTP ${res.status}`;
        lastError = `${model}: ${msg}`;
        if ([404, 429, 500, 503].includes(res.status)) continue;
        throw new Error(msg);
      }

      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim();

      if (!text) {
        lastError = `${model}: Empty response`;
        continue;
      }

      return { text, modelUsed: model };
    } catch (err) {
      lastError = `${model}: ${err.message}`;
    }
  }

  throw new Error(lastError || 'All Gemini models failed. Please check API key and quota.');
}

function safeParseJson(raw) {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

export async function handler(event) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, x-gemini-key',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const apiKey = process.env.GEMINI_API_KEY || event.headers['x-gemini-key'] || event.headers['X-Gemini-Key'];

    if (!apiKey) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({
          error: 'API_KEY_MISSING',
          message: 'Gemini API key set nahi hai. Netlify Environment Variables mein GEMINI_API_KEY daalein ya Settings mein key save karein.',
        }),
      };
    }

    const { action = 'chat', paperKey = 'Paper 2', mode = 'chat', modelTier = 'balanced' } = body;

    const fastModels = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    const deepModels = ['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-2.0-flash'];
    const models = modelTier === 'deep' ? deepModels : fastModels;

    if (action === 'evaluate') {
      const { questionText = '', maxMarks = '', writtenAnswer = '', images = [] } = body;
      const parts = [];

      let userPrompt = 'Evaluate this CA Foundation answer strictly as an ICAI Head Examiner using the required JSON schema.';
      if (questionText) userPrompt += `\n\nQuestion: ${questionText}`;
      if (maxMarks) userPrompt += `\nMax Marks: ${maxMarks}`;
      if (writtenAnswer) userPrompt += `\n\nTyped Student Answer:\n${writtenAnswer}`;
      if (images.length > 0) {
        userPrompt += `\n\n${images.length} handwritten answer sheet image(s) attached below. Read every line, table, narration, section number, and working note carefully.`;
      }

      parts.push({ text: userPrompt });

      for (const img of images.slice(0, 4)) {
        if (img?.base64 && img?.mimeType) {
          parts.push({
            inlineData: {
              mimeType: img.mimeType,
              data: img.base64,
            },
          });
        }
      }

      const systemInstruction = buildExaminerPrompt(paperKey, questionText, maxMarks);
      const result = await callGemini({
        apiKey,
        models: modelTier === 'deep' ? deepModels : ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
        contents: [{ role: 'user', parts }],
        systemInstruction,
        jsonMode: true,
        temperature: 0.15,
      });

      const evaluation = safeParseJson(result.text);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ ok: true, evaluation, modelUsed: result.modelUsed }),
      };
    }

    if (action === 'generate_test') {
      const systemInstruction = buildTestGeneratorPrompt(body);
      const result = await callGemini({
        apiKey,
        models: fastModels,
        contents: [{ role: 'user', parts: [{ text: 'Generate the CA Foundation test JSON now. Verify all math and ICAI New Scheme rules.' }] }],
        systemInstruction,
        jsonMode: true,
        temperature: 0.35,
      });

      const test = safeParseJson(result.text);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ ok: true, test, modelUsed: result.modelUsed }),
      };
    }

    const { messages = [], images = [] } = body;
    const paper = PAPER_SYLLABUS[paperKey] || PAPER_SYLLABUS['Paper 1'];
    const modeInstr = MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS.chat;

    const systemInstruction = `You are **CA Sarthi**, an elite, strictly exam-focused AI Mentor & ICAI Examiner for CA Foundation (New Scheme 2024+).
Current Active Subject: ${paper.name}
${paper.rules}

Active Plugin / Output Mode: ${mode}
${modeInstr}

Language Rule: Mirror the student's language naturally (clear English for English queries, crisp natural Hinglish/Roman Hindi if the student asks in Hinglish, while always keeping exact ICAI legal/accounting terms and exam-writing lines in proper English). Zero fluff — 100% focused on scoring 60+ Exemption.`;

    const recent = messages.slice(-10);
    const contents = recent.map((m, idx) => {
      const isLast = idx === recent.length - 1;
      const parts = [{ text: m.content || 'Please analyze the attached image.' }];
      if (isLast && m.role === 'user' && images.length > 0) {
        for (const img of images.slice(0, 4)) {
          if (img?.base64 && img?.mimeType) {
            parts.push({
              inlineData: {
                mimeType: img.mimeType,
                data: img.base64,
              },
            });
          }
        }
      }
      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts,
      };
    });

    const result = await callGemini({
      apiKey,
      models,
      contents,
      systemInstruction,
      jsonMode: false,
      temperature: 0.3,
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ ok: true, reply: result.text, modelUsed: result.modelUsed }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'SERVER_ERROR',
        message: err.message || 'Something went wrong while contacting CA Sarthi engine.',
      }),
    };
  }
}
