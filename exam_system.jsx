import { useState, useRef, useCallback } from "react";

// ─── Helpers ────────────────────────────────────────────────────────────────

function normalize(s) {
  return String(s ?? "").toLowerCase().replace(/\s+/g, " ").trim();
}
function numericClose(a, b, tol = 0.02) {
  const na = parseFloat(String(a).replace(/,/g, ""));
  const nb = parseFloat(String(b).replace(/,/g, ""));
  if (isNaN(na) || isNaN(nb)) return false;
  if (nb === 0) return Math.abs(na) < tol;
  return Math.abs((na - nb) / nb) < tol;
}

// ─── PDF Text Extractor (PDF.js via CDN) ────────────────────────────────────

async function extractTextFromPDF(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const pdfjsLib = window["pdfjs-dist/build/pdf"];
        if (!pdfjsLib) { resolve(simulatePDFText(file.name)); return; }
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        const pdf = await pdfjsLib.getDocument({ data: e.target.result }).promise;
        let text = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          text += content.items.map((x) => x.str).join(" ") + "\n";
        }
        resolve(text);
      } catch {
        resolve(simulatePDFText(file.name));
      }
    };
    reader.readAsArrayBuffer(file);
  });
}

function simulatePDFText(name) {
  if (name.toLowerCase().includes("answer")) return SAMPLE_ANSWER_TEXT;
  return SAMPLE_QUESTION_TEXT;
}

// ─── Sample data (used when PDF.js not available / demo mode) ───────────────

const SAMPLE_QUESTION_TEXT = `
GCSE Edexcel Mathematics – Practice Paper
Foundation & Higher Tier

SECTION A – Multiple Choice Questions (10 marks)
Q1. What is the HCF of 24 and 36?
A) 4   B) 6   C) 12   D) 8

Q2. Which of the following is a prime number?
A) 9   B) 15   C) 17   D) 21

Q3. Simplify 3x + 5x – 2x.
A) 8x   B) 6x   C) 10x   D) 4x

Q4. [H] What is the value of 2^(-3)?
A) -8   B) 1/8   C) -1/8   D) 8

Q5. What is 15% of 200?
A) 15   B) 25   C) 30   D) 35

Q6. Solve: 2x + 4 = 12
A) x = 2   B) x = 4   C) x = 8   D) x = 6

Q7. [H] If y = 3x² – 2, what is y when x = –2?
A) 10   B) 14   C) –2   D) 6

Q8. What is the area of a triangle with base 8 cm and height 5 cm?
A) 40 cm²   B) 20 cm²   C) 13 cm²   D) 80 cm²

Q9. Express 0.35 as a fraction in its simplest form.
A) 35/100   B) 7/20   C) 7/10   D) 3/5

Q10. [H] Factorise x² + 5x + 6.
A) (x+2)(x+3)   B) (x+1)(x+6)   C) (x–2)(x–3)   D) (x+6)(x–1)

SECTION B – Match the Columns (5 marks)
Match each term in Column A with its definition in Column B.

Column A:               Column B:
1. Integer              P. A number that can only be divided by 1 and itself
2. Prime number         Q. The bottom number of a fraction
3. Denominator          R. A whole number (positive, negative, or zero)
4. Coefficient          S. The numerical factor in an algebraic term
5. Perpendicular        T. Lines meeting at 90 degrees

SECTION C – Fill in the Blanks (5 marks)
FIB1. The square root of 144 is _______.
FIB2. [H] The value of π (pi) to 2 decimal places is _______.
FIB3. A quadrilateral with all sides equal and all angles 90° is a _______.
FIB4. The gradient of a horizontal line is _______.
FIB5. [H] The sum of interior angles of a hexagon is _______ degrees.

SECTION D – Short Questions (12 marks)
SQ1. Define a rational number and give one example. [1 mark]
SQ2. What is the difference between a factor and a multiple? Give examples. [2 marks]
SQ3. [H] Explain what it means for two lines to be parallel and give a real-world example. [2 marks]
SQ4. What is Pythagoras' Theorem? State it in words and using a formula. [2 marks]
SQ5. Explain the order of operations (BODMAS/BIDMAS) with an example. [2 marks]
SQ6. [H] What is the difference between a linear and a quadratic equation? Give an example of each. [3 marks]

SECTION E – Numericals (5 marks)
N1. A rectangle has length 12 cm and width 7 cm. Find: (a) its perimeter (b) its area.
Formula: Perimeter = 2(l + w), Area = l × w

N2. [H] Solve the quadratic equation: x² – 5x + 6 = 0
Formula: x = (–b ± √(b²–4ac)) / 2a

N3. A car travels 150 km in 2.5 hours. Calculate its average speed.
Formula: Speed = Distance ÷ Time

N4. [H] Find the gradient of the line passing through (2, 3) and (6, 11).
Formula: m = (y₂ – y₁) / (x₂ – x₁)

N5. Calculate simple interest on £800 at 5% per year for 3 years.
Formula: SI = (P × R × T) / 100
`;

const SAMPLE_ANSWER_TEXT = `
ANSWER KEY

SECTION A – MCQ
Q1: C
Q2: C
Q3: B
Q4: B
Q5: C
Q6: B
Q7: A
Q8: B
Q9: B
Q10: A

SECTION B – Match Columns
1-R
2-P
3-Q
4-S
5-T

SECTION C – Fill in the Blanks
FIB1: 12
FIB2: 3.14
FIB3: Square
FIB4: 0
FIB5: 720

SECTION D – Short Questions (Model Answers)
SQ1: A rational number is any number that can be expressed as a fraction p/q where p and q are integers and q ≠ 0. Example: 3/4 or 0.5.
SQ2: A factor divides a number exactly (e.g. factors of 12: 1,2,3,4,6,12). A multiple is what you get when you multiply a number (e.g. multiples of 3: 3,6,9,12...).
SQ3: Two lines are parallel when they are always the same distance apart and never meet, no matter how far they are extended. Real-world example: railway tracks or the opposite sides of a rectangle.
SQ4: Pythagoras' Theorem states that in a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides. Formula: a² + b² = c², where c is the hypotenuse.
SQ5: BODMAS stands for Brackets, Orders (powers/roots), Division, Multiplication, Addition, Subtraction. It defines the order to solve expressions. Example: 2 + 3 × 4 = 2 + 12 = 14 (not 20).
SQ6: A linear equation has the highest power of the variable as 1, e.g. 2x + 3 = 7. A quadratic equation has the highest power as 2, e.g. x² – 5x + 6 = 0. Quadratics can have two solutions while linear equations have one.

SECTION E – Numericals
N1: (a) Perimeter = 2(12+7) = 38 cm   (b) Area = 12×7 = 84 cm²
N2: x = 2 or x = 3
N3: Speed = 150 ÷ 2.5 = 60 km/h
N4: m = (11–3)/(6–2) = 8/4 = 2
N5: SI = (800 × 5 × 3) / 100 = £120
`;

// ─── Parser ─────────────────────────────────────────────────────────────────

function parseQuestions(qText) {
  const questions = [];
  const lines = qText.split("\n").map((l) => l.trim()).filter(Boolean);

  // MCQ
  for (const line of lines) {
    const m = line.match(/^(Q\d+)\.\s*(\[H\]\s*)?(.*)/);
    if (!m) continue;
    const id = m[1];
    const higher = Boolean(m[2]);
    const qText2 = m[3].trim();
    if (qText2) {
      const opts = [];
      const idx = lines.indexOf(line);
      for (let i = idx + 1; i < Math.min(idx + 5, lines.length); i++) {
        const om = lines[i].match(/^([A-D])\)\s+(.+)/);
        if (om) opts.push({ label: om[1], text: om[2] });
        else break;
      }
      if (opts.length >= 2) {
        questions.push({ id, type: "mcq", text: qText2, options: opts, higher, studentAnswer: null, marks: 1 });
      }
    }
  }

  // Match columns
  const matchSection = qText.match(/SECTION B[\s\S]*?SECTION C/);
  if (matchSection) {
    const colAItems = [];
    const colBItems = [];
    const colAPattern = /(\d)\.\s+([A-Za-z\s]+)/g;
    const colBPattern = /([A-Z])\.\s+([A-Za-z\s,()]+)/g;
    let ma, mb;
    while ((ma = colAPattern.exec(matchSection[0])) !== null) {
      if (parseInt(ma[1]) <= 5) colAItems.push({ num: ma[1], text: ma[2].trim() });
    }
    while ((mb = colBPattern.exec(matchSection[0])) !== null) {
      if (/^[A-T]$/.test(mb[1])) colBItems.push({ letter: mb[1], text: mb[2].trim() });
    }
    if (colAItems.length >= 4 && colBItems.length >= 4) {
      questions.push({
        id: "MATCH1", type: "match", higher: false, marks: 5,
        columnA: colAItems.slice(0, 5),
        columnB: colBItems.slice(0, 5),
        studentAnswer: {},
        text: "Match each term in Column A with its correct definition in Column B.",
      });
    }
  }

  // Fill in blanks
  for (const line of lines) {
    const m = line.match(/^(FIB\d+)\.\s*(\[H\]\s*)?(.*?)_+\.?\s*$/);
    if (m) {
      questions.push({ id: m[1], type: "fib", text: m[3].trim(), higher: Boolean(m[2]), studentAnswer: "", marks: 1 });
    }
  }

  // Short questions
  for (const line of lines) {
    const m = line.match(/^(SQ\d+)\.\s*(\[H\]\s*)?(.*?)(\[\d+ marks?\])/);
    if (m) {
      const markMatch = m[4].match(/(\d+)/);
      questions.push({ id: m[1], type: "short", text: m[3].trim() + " " + m[4], higher: Boolean(m[2]), studentAnswer: "", marks: markMatch ? parseInt(markMatch[1]) : 2 });
    }
  }

  // Numericals
  for (const line of lines) {
    const m = line.match(/^(N\d+)\.\s*(\[H\]\s*)?(.*)/);
    if (m) {
      const formulaIdx = lines.indexOf(line) + 1;
      const formulaLine = formulaIdx < lines.length && lines[formulaIdx].toLowerCase().startsWith("formula") ? lines[formulaIdx] : "";
      questions.push({ id: m[1], type: "numerical", text: m[3].trim(), formula: formulaLine, higher: Boolean(m[2]), studentAnswer: "", marks: 2 });
    }
  }

  return questions;
}

function parseAnswers(aText) {
  const answers = {};
  const lines = aText.split("\n").map((l) => l.trim()).filter(Boolean);

  for (const line of lines) {
    // MCQ: Q1: C
    const mcq = line.match(/^(Q\d+):\s*([A-D])$/);
    if (mcq) { answers[mcq[1]] = mcq[2]; continue; }

    // Match: 1-R
    const match = line.match(/^(\d)-([A-Z])$/);
    if (match) {
      if (!answers["MATCH1"]) answers["MATCH1"] = {};
      answers["MATCH1"][match[1]] = match[2];
      continue;
    }

    // FIB: FIB1: 12
    const fib = line.match(/^(FIB\d+):\s*(.+)$/);
    if (fib) { answers[fib[1]] = fib[2]; continue; }

    // Short: SQ1: ...
    const sq = line.match(/^(SQ\d+):\s*(.+)/);
    if (sq) { answers[sq[1]] = sq[2]; continue; }

    // Numerical: N1: ...
    const num = line.match(/^(N\d+):\s*(.+)/);
    if (num) { answers[num[1]] = num[2]; continue; }
  }

  return answers;
}

// ─── Semantic checking via Claude API ───────────────────────────────────────

async function semanticScore(question, studentAnswer, modelAnswer, maxMarks) {
  try {
    const prompt = `You are an experienced GCSE mathematics examiner. Score the student's answer fairly.

Question: ${question}
Model answer (for examiner reference): ${modelAnswer}
Student answer: ${studentAnswer}
Maximum marks: ${maxMarks}

Evaluate how well the student's answer captures the key ideas in the model answer, even if worded differently.
Give a score from 0 to ${maxMarks} and a brief one-sentence feedback.

Respond ONLY in this exact JSON format with no markdown:
{"score": <number>, "feedback": "<one sentence>"}`;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await res.json();
    const text = data.content?.map((c) => c.text || "").join("") || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    return { score: Math.min(parsed.score, maxMarks), feedback: parsed.feedback };
  } catch {
    // Fallback: simple keyword check
    const overlap = normalize(studentAnswer).split(" ").filter((w) => w.length > 3 && normalize(modelAnswer).includes(w)).length;
    const score = Math.min(Math.round((overlap / 4) * maxMarks), maxMarks);
    return { score, feedback: "Auto-scored based on keyword matching." };
  }
}

// ─── Results storage ────────────────────────────────────────────────────────

function saveResult(studentName, score, total, details) {
  try {
    const existing = JSON.parse(localStorage.getItem("exam_results") || "[]");
    existing.push({ studentName, score, total, percent: Math.round((score / total) * 100), date: new Date().toLocaleString(), details });
    localStorage.setItem("exam_results", JSON.stringify(existing));
  } catch {}
}

function loadResults() {
  try { return JSON.parse(localStorage.getItem("exam_results") || "[]"); } catch { return []; }
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const S = {
  wrap: { fontFamily: "Georgia, 'Times New Roman', serif", maxWidth: 820, margin: "0 auto", padding: "20px 16px", color: "var(--color-text-primary)" },
  header: { background: "var(--color-background-secondary)", border: "2px solid var(--color-border-primary)", borderRadius: 8, padding: "16px 20px", marginBottom: 20 },
  h1: { fontSize: 22, fontWeight: 500, margin: 0, fontFamily: "Georgia, serif" },
  h2: { fontSize: 18, fontWeight: 500, marginTop: 0 },
  h3: { fontSize: 16, fontWeight: 500 },
  card: { background: "var(--color-background-secondary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 8, padding: "16px 20px", marginBottom: 14 },
  higherBadge: { display: "inline-block", background: "#E6F1FB", color: "#0C447C", fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 4, marginLeft: 8, verticalAlign: "middle" },
  optBtn: (selected) => ({ display: "block", width: "100%", textAlign: "left", padding: "9px 14px", marginBottom: 6, borderRadius: 6, border: selected ? "2px solid var(--color-text-info)" : "1px solid var(--color-border-tertiary)", background: selected ? "var(--color-background-info)" : "var(--color-background-primary)", cursor: "pointer", fontSize: 15 }),
  input: { width: "100%", padding: "8px 10px", border: "1px solid var(--color-border-tertiary)", borderRadius: 6, fontSize: 15, background: "var(--color-background-primary)", color: "var(--color-text-primary)", boxSizing: "border-box" },
  textarea: { width: "100%", padding: "8px 10px", border: "1px solid var(--color-border-tertiary)", borderRadius: 6, fontSize: 15, minHeight: 80, background: "var(--color-background-primary)", color: "var(--color-text-primary)", boxSizing: "border-box", resize: "vertical" },
  btn: (color) => ({ padding: "10px 22px", borderRadius: 6, border: "none", background: color || "#185FA5", color: "#fff", fontSize: 15, fontWeight: 500, cursor: "pointer" }),
  resultBg: (pct) => pct >= 70 ? "#EAF3DE" : pct >= 50 ? "#FAEEDA" : "#FCEBEB",
  resultColor: (pct) => pct >= 70 ? "#3B6D11" : pct >= 50 ? "#854F0B" : "#A32D2D",
  uploadBox: { border: "2px dashed var(--color-border-secondary)", borderRadius: 8, padding: "28px 20px", textAlign: "center", cursor: "pointer", marginBottom: 12 },
};

// ─── Components ──────────────────────────────────────────────────────────────

function UploadStep({ onParsed }) {
  const [qFile, setQFile] = useState(null);
  const [aFile, setAFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("demo");
  const qRef = useRef(); const aRef = useRef();

  async function start() {
    setLoading(true);
    let qText = SAMPLE_QUESTION_TEXT;
    let aText = SAMPLE_ANSWER_TEXT;
    if (mode === "upload" && qFile && aFile) {
      [qText, aText] = await Promise.all([extractTextFromPDF(qFile), extractTextFromPDF(aFile)]);
    }
    const questions = parseQuestions(qText);
    const answers = parseAnswers(aText);
    setLoading(false);
    onParsed(questions, answers);
  }

  return (
    <div style={S.wrap}>
      <div style={S.header}>
        <h1 style={S.h1}>GCSE Maths Exam System</h1>
        <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--color-text-secondary)" }}>Upload question + answer PDFs to generate an interactive exam. Short questions are auto-scored by AI.</p>
      </div>

      <div style={S.card}>
        <h2 style={S.h2}>Step 1 — Choose mode</h2>
        <div style={{ display: "flex", gap: 10 }}>
          {["demo", "upload"].map((m) => (
            <button key={m} style={{ ...S.btn(mode === m ? "#185FA5" : "var(--color-background-tertiary)"), color: mode === m ? "#fff" : "var(--color-text-primary)" }} onClick={() => setMode(m)}>
              {m === "demo" ? "Demo (built-in paper)" : "Upload my PDFs"}
            </button>
          ))}
        </div>
      </div>

      {mode === "upload" && (
        <div style={S.card}>
          <h2 style={S.h2}>Step 2 — Upload PDFs</h2>
          <div style={S.uploadBox} onClick={() => qRef.current.click()}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>📄</div>
            <div style={{ fontWeight: 500 }}>{qFile ? qFile.name : "Questions PDF"}</div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Click to select</div>
            <input ref={qRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={(e) => setQFile(e.target.files[0])} />
          </div>
          <div style={S.uploadBox} onClick={() => aRef.current.click()}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>📋</div>
            <div style={{ fontWeight: 500 }}>{aFile ? aFile.name : "Answers PDF"}</div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>Click to select</div>
            <input ref={aRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={(e) => setAFile(e.target.files[0])} />
          </div>
        </div>
      )}

      <button style={{ ...S.btn(), marginTop: 4 }} onClick={start} disabled={loading || (mode === "upload" && (!qFile || !aFile))}>
        {loading ? "Parsing PDFs…" : "Start Exam →"}
      </button>
    </div>
  );
}

function ExamStep({ questions, onSubmit }) {
  const [answers, setAnswers] = useState(() => {
    const init = {};
    questions.forEach((q) => { init[q.id] = q.type === "match" ? {} : ""; });
    return init;
  });
  const [name, setName] = useState("");
  const [filter, setFilter] = useState("all");

  const setAns = (id, val) => setAnswers((prev) => ({ ...prev, [id]: val }));
  const setMatchAns = (id, num, letter) => setAnswers((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), [num]: letter } }));

  const filtered = filter === "higher" ? questions.filter((q) => q.higher) : filter === "foundation" ? questions.filter((q) => !q.higher) : questions;
  const total = questions.reduce((s, q) => s + q.marks, 0);
  const answered = questions.filter((q) => q.type === "match" ? Object.keys(answers[q.id] || {}).length >= (q.columnA?.length || 0) : String(answers[q.id] || "").trim().length > 0).length;

  const sectionOrder = ["mcq", "match", "fib", "short", "numerical"];
  const sectionNames = { mcq: "Section A — Multiple Choice", match: "Section B — Match the Columns", fib: "Section C — Fill in the Blanks", short: "Section D — Short Questions", numerical: "Section E — Numericals" };
  const grouped = {};
  for (const t of sectionOrder) { grouped[t] = filtered.filter((q) => q.type === t); }

  return (
    <div style={S.wrap}>
      <div style={S.header}>
        <h1 style={S.h1}>GCSE Mathematics Practice Paper</h1>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 10, flexWrap: "wrap" }}>
          <input style={{ ...S.input, width: 220 }} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
          <span style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{answered}/{questions.length} answered · {total} total marks</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            {["all", "foundation", "higher"].map((f) => (
              <button key={f} style={{ ...S.btn(filter === f ? "#185FA5" : "var(--color-background-tertiary)"), color: filter === f ? "#fff" : "var(--color-text-primary)", padding: "6px 12px", fontSize: 13 }} onClick={() => setFilter(f)}>
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {sectionOrder.map((type) => grouped[type].length === 0 ? null : (
        <div key={type}>
          <h2 style={{ ...S.h2, borderBottom: "1px solid var(--color-border-tertiary)", paddingBottom: 8 }}>{sectionNames[type]}</h2>
          {grouped[type].map((q) => (
            <div key={q.id} style={S.card}>
              <div style={{ fontWeight: 500, marginBottom: 10, fontSize: 15 }}>
                {q.id}.&nbsp;{q.text}
                {q.higher && <span style={S.higherBadge}>Higher ★</span>}
                <span style={{ float: "right", fontSize: 13, color: "var(--color-text-secondary)", fontWeight: 400 }}>[{q.marks} {q.marks === 1 ? "mark" : "marks"}]</span>
              </div>
              {q.formula && <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 10, fontStyle: "italic" }}>{q.formula}</div>}

              {q.type === "mcq" && q.options.map((opt) => (
                <button key={opt.label} style={S.optBtn(answers[q.id] === opt.label)} onClick={() => setAns(q.id, opt.label)}>
                  <strong>{opt.label})</strong> {opt.text}
                </button>
              ))}

              {q.type === "match" && (
                <div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                    <div><strong>Column A</strong>{q.columnA.map((a) => <div key={a.num} style={{ padding: "6px 0", borderBottom: "1px solid var(--color-border-tertiary)", fontSize: 14 }}>{a.num}. {a.text}</div>)}</div>
                    <div><strong>Column B</strong>{q.columnB.map((b) => <div key={b.letter} style={{ padding: "6px 0", borderBottom: "1px solid var(--color-border-tertiary)", fontSize: 14 }}>{b.letter}. {b.text}</div>)}</div>
                  </div>
                  {q.columnA.map((a) => (
                    <div key={a.num} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <span style={{ minWidth: 120, fontSize: 14 }}>{a.num}. {a.text} →</span>
                      <select style={{ ...S.input, width: 80 }} value={answers[q.id]?.[a.num] || ""} onChange={(e) => setMatchAns(q.id, a.num, e.target.value)}>
                        <option value="">—</option>
                        {q.columnB.map((b) => <option key={b.letter} value={b.letter}>{b.letter}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              )}

              {q.type === "fib" && (
                <input style={S.input} placeholder="Your answer…" value={answers[q.id] || ""} onChange={(e) => setAns(q.id, e.target.value)} />
              )}

              {(q.type === "short" || q.type === "numerical") && (
                <textarea style={S.textarea} placeholder="Write your answer here…" value={answers[q.id] || ""} onChange={(e) => setAns(q.id, e.target.value)} />
              )}
            </div>
          ))}
        </div>
      ))}

      <div style={{ textAlign: "center", marginTop: 10 }}>
        <button style={{ ...S.btn("#0F6E56"), fontSize: 16, padding: "12px 32px" }} onClick={() => onSubmit(name, answers)}>
          Submit Paper &amp; See Results →
        </button>
      </div>
    </div>
  );
}

function ResultsStep({ studentName, questions, studentAnswers, modelAnswers, onReset }) {
  const [results, setResults] = useState(null);
  const [checking, setChecking] = useState(false);
  const [progress, setProgress] = useState(0);

  const runChecking = useCallback(async () => {
    setChecking(true);
    const res = {};
    let done = 0;

    for (const q of questions) {
      const sa = studentAnswers[q.id];
      const ma = modelAnswers[q.id];

      if (!sa && !ma) { res[q.id] = { score: 0, max: q.marks, feedback: "Not answered." }; done++; setProgress(Math.round((done / questions.length) * 100)); continue; }
      if (!sa) { res[q.id] = { score: 0, max: q.marks, feedback: "Not answered." }; done++; setProgress(Math.round((done / questions.length) * 100)); continue; }

      if (q.type === "mcq") {
        const correct = normalize(sa) === normalize(ma);
        res[q.id] = { score: correct ? 1 : 0, max: 1, feedback: correct ? "Correct." : `Incorrect. Answer: ${ma}` };
      } else if (q.type === "fib") {
        const correct = normalize(sa) === normalize(ma);
        res[q.id] = { score: correct ? 1 : 0, max: 1, feedback: correct ? "Correct." : `Expected: ${ma}` };
      } else if (q.type === "match") {
        let matchScore = 0;
        const matchFeedback = [];
        for (const a of questions.find((x) => x.id === q.id)?.columnA || []) {
          const studentPick = sa?.[a.num];
          const correctPick = ma?.[a.num];
          if (normalize(studentPick) === normalize(correctPick)) { matchScore++; }
          else { matchFeedback.push(`${a.num}→${correctPick}`); }
        }
        res[q.id] = { score: matchScore, max: q.marks, feedback: matchFeedback.length ? `Wrong pairs: ${matchFeedback.join(", ")}` : "All correct!" };
      } else if (q.type === "numerical") {
        // Extract first number from both answers
        const saNum = String(sa).match(/-?[\d.]+/)?.[0];
        const maNum = String(ma).match(/-?[\d.]+/)?.[0];
        const close = saNum && maNum && numericClose(saNum, maNum);
        const textMatch = normalize(sa).split(/\s+/).some((w) => normalize(String(ma)).includes(w) && w.length > 2);
        const score = close || textMatch ? q.marks : normalize(sa).length > 5 ? Math.ceil(q.marks / 2) : 0;
        res[q.id] = { score, max: q.marks, feedback: close ? "Correct answer." : `Model answer: ${ma}` };
      } else if (q.type === "short") {
        const { score, feedback } = await semanticScore(q.text, sa, String(ma || ""), q.marks);
        res[q.id] = { score, max: q.marks, feedback };
      }

      done++; setProgress(Math.round((done / questions.length) * 100));
    }

    const totalScore = Object.values(res).reduce((s, r) => s + r.score, 0);
    const totalMax = Object.values(res).reduce((s, r) => s + r.max, 0);
    saveResult(studentName || "Anonymous", totalScore, totalMax, res);
    setResults({ res, totalScore, totalMax });
    setChecking(false);
  }, [questions, studentAnswers, modelAnswers, studentName]);

  if (!results && !checking) {
    return (
      <div style={S.wrap}>
        <div style={S.header}><h1 style={S.h1}>Checking your answers…</h1><p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--color-text-secondary)" }}>Short questions will be scored by AI. This may take a moment.</p></div>
        <button style={{ ...S.btn("#185FA5"), fontSize: 16, padding: "12px 32px" }} onClick={runChecking}>Check Answers →</button>
      </div>
    );
  }

  if (checking) {
    return (
      <div style={S.wrap}>
        <div style={S.header}><h1 style={S.h1}>Marking your paper…</h1></div>
        <div style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: 20 }}>
          <div style={{ height: 12, background: "var(--color-border-tertiary)", borderRadius: 6, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${progress}%`, background: "#185FA5", transition: "width 0.3s", borderRadius: 6 }} />
          </div>
          <div style={{ marginTop: 8, fontSize: 14, color: "var(--color-text-secondary)", textAlign: "center" }}>{progress}% — Scoring questions…</div>
        </div>
      </div>
    );
  }

  const { res, totalScore, totalMax } = results;
  const pct = Math.round((totalScore / totalMax) * 100);
  const grade = pct >= 70 ? "Pass" : pct >= 50 ? "Near Pass" : "Below Pass";
  const savedAll = loadResults();

  return (
    <div style={S.wrap}>
      <div style={{ ...S.header, background: S.resultBg(pct), borderColor: S.resultColor(pct) }}>
        <h1 style={{ ...S.h1, color: S.resultColor(pct) }}>{studentName || "Student"} — {grade}</h1>
        <div style={{ fontSize: 28, fontWeight: 500, color: S.resultColor(pct), margin: "8px 0" }}>{totalScore} / {totalMax} ({pct}%)</div>
        <div style={{ fontSize: 14, color: "var(--color-text-secondary)" }}>Short questions scored semantically by Claude AI · Results saved</div>
      </div>

      {questions.map((q) => {
        const r = res[q.id];
        if (!r) return null;
        const ok = r.score >= r.max;
        const partial = r.score > 0 && r.score < r.max;
        const bg = ok ? "#EAF3DE" : partial ? "#FAEEDA" : "#FCEBEB";
        const tc = ok ? "#3B6D11" : partial ? "#854F0B" : "#A32D2D";
        return (
          <div key={q.id} style={{ ...S.card, borderLeft: `4px solid ${tc}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ fontWeight: 500, fontSize: 14, flex: 1 }}>{q.id}. {q.text.slice(0, 80)}{q.text.length > 80 ? "…" : ""}{q.higher && <span style={S.higherBadge}>Higher ★</span>}</div>
              <span style={{ ...S.higherBadge, background: bg, color: tc, minWidth: 52, textAlign: "center" }}>{r.score}/{r.max}</span>
            </div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginTop: 6 }}>
              {q.type === "short" ? <em>AI: {r.feedback}</em> : r.feedback}
            </div>
          </div>
        );
      })}

      <div style={{ marginTop: 20 }}>
        <h2 style={S.h2}>All saved results</h2>
        {savedAll.length === 0 ? <p style={{ color: "var(--color-text-secondary)" }}>No saved results yet.</p> : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead><tr style={{ background: "var(--color-background-tertiary)" }}>
                {["Student", "Score", "%", "Date"].map((h) => <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontWeight: 500, borderBottom: "1px solid var(--color-border-tertiary)" }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {savedAll.slice(-10).reverse().map((r, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid var(--color-border-tertiary)" }}>
                    <td style={{ padding: "8px 12px" }}>{r.studentName}</td>
                    <td style={{ padding: "8px 12px" }}>{r.score}/{r.total}</td>
                    <td style={{ padding: "8px 12px", color: S.resultColor(r.percent) }}>{r.percent}%</td>
                    <td style={{ padding: "8px 12px", color: "var(--color-text-secondary)" }}>{r.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <button style={{ ...S.btn("#185FA5"), marginTop: 16 }} onClick={onReset}>Start New Exam →</button>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────

export default function App() {
  const [step, setStep] = useState("upload");
  const [questions, setQuestions] = useState([]);
  const [modelAnswers, setModelAnswers] = useState({});
  const [studentAnswers, setStudentAnswers] = useState({});
  const [studentName, setStudentName] = useState("");

  return (
    <div>
      {step === "upload" && (
        <UploadStep onParsed={(qs, ans) => { setQuestions(qs); setModelAnswers(ans); setStep("exam"); }} />
      )}
      {step === "exam" && (
        <ExamStep questions={questions} onSubmit={(name, ans) => { setStudentName(name); setStudentAnswers(ans); setStep("results"); }} />
      )}
      {step === "results" && (
        <ResultsStep studentName={studentName} questions={questions} studentAnswers={studentAnswers} modelAnswers={modelAnswers} onReset={() => setStep("upload")} />
      )}
    </div>
  );
}
