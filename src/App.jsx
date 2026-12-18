import { useEffect, useState } from "react";

const CATEGORIES = ["UI", "Performance", "Feature Request", "Bug"];
const COLORS = {
  UI: "#7c3aed",
  Performance: "#0f766e",
  "Feature Request": "#2f45d6",
  Bug: "#c0264b",
};
const MAX = 120;
const KEY = "feedback-board";

const SAMPLE = [
  { id: "s1", text: "A dark mode would make working late much easier.", category: "Feature Request", votes: 24 },
  { id: "s2", text: "The dashboard takes too long to load on mobile.", category: "Performance", votes: 11 },
];

function loadItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : SAMPLE;
  } catch {
    return SAMPLE;
  }
}

export default function App() {
  const [items, setItems] = useState(loadItems);
  const [text, setText] = useState("");
  const [category, setCategory] = useState("UI");
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable; the app still works in memory.
    }
  }, [items]);

  function handleSubmit(e) {
    e.preventDefault();
    const clean = text.trim();
    if (clean.length < 5) {
      setError("Write at least 5 characters.");
      return;
    }
    const item = { id: Date.now().toString(), text: clean, category, votes: 0 };
    setItems((prev) => [item, ...prev]);
    setText("");
    setError("");
    setFilter("All");
    setQuery("");
  }

  const upvote = (id) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, votes: i.votes + 1 } : i)));

  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const visible = items.filter(
    (i) =>
      (filter === "All" || i.category === filter) &&
      i.text.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <main className="board">
      <style>{CSS}</style>

      <header>
        <h1>Good products start with better feedback.</h1>
        <p>Share ideas, improvements and bug reports.</p>
      </header>

      <form className="panel" onSubmit={handleSubmit}>
        <label htmlFor="idea">Share an idea</label>
        <textarea
          id="idea"
          rows="3"
          maxLength={MAX}
          placeholder="What would you like us to improve?"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
        />
        <div className="row">
          <select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <span className="muted">{text.length}/{MAX}</span>
          <button className="primary" disabled={!text.trim()}>Submit feedback</button>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </form>

      <section>
        <div className="row">
          <h2>Community feedback</h2>
          <span className="muted">{visible.length} of {items.length} ideas</span>
        </div>

        <input
          type="search"
          aria-label="Search feedback"
          placeholder="Search feedback"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="chips">
          {["All", ...CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              className={filter === c ? "chip active" : "chip"}
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="empty">
            {items.length === 0
              ? "No feedback yet. Add the first idea above."
              : "Nothing matches. Try another keyword or category."}
          </p>
        ) : (
          visible.map((i) => (
            <article key={i.id} className="card" style={{ borderLeftColor: COLORS[i.category] }}>
              <strong style={{ color: COLORS[i.category] }}>{i.category}</strong>
              <p>{i.text}</p>
              <div className="row">
                <button type="button" className="chip" onClick={() => upvote(i.id)}>
                  ▲ {i.votes}
                </button>
                <button type="button" className="delete" onClick={() => remove(i.id)}>
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </main>
  );
}

const CSS = `
* { box-sizing: border-box; }
body { margin: 0; background: #eef0fb; color: #171a3a; font-family: "Segoe UI", system-ui, sans-serif; }
.board { max-width: 640px; margin: 0 auto; padding: 32px 16px; }
h1 { font-size: 2rem; line-height: 1.15; margin: 0 0 8px; }
h2 { font-size: 1.15rem; }
header p, .muted { color: #5d6186; }
.panel { background: #fff; border-radius: 14px; padding: 18px; margin: 24px 0; }
label { font-weight: 600; }
textarea, select, input { font: inherit; color: inherit; background: #fff; border: 1px solid #c9cce6; border-radius: 8px; padding: 10px; }
textarea, input { width: 100%; }
textarea { margin: 8px 0; resize: vertical; }
.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
button { font: inherit; cursor: pointer; }
.primary { background: #2f45d6; color: #fff; border: 0; border-radius: 999px; padding: 10px 18px; }
.primary:disabled { opacity: .45; cursor: not-allowed; }
.chips { display: flex; gap: 8px; flex-wrap: wrap; margin: 12px 0 16px; }
.chip { background: #fff; color: inherit; border: 1px solid #c9cce6; border-radius: 999px; padding: 6px 14px; }
.chip.active { background: #171a3a; border-color: #171a3a; color: #fff; }
.card { background: #fff; border-left: 5px solid; border-radius: 10px; padding: 14px 16px; margin-bottom: 12px; overflow-wrap: anywhere; }
.delete { background: none; border: 0; color: #c0264b; }
.empty { text-align: center; padding: 32px; border: 2px dashed #c9cce6; border-radius: 12px; }
.error { color: #c0264b; margin-bottom: 0; }
:focus-visible { outline: 3px solid #8b9bff; outline-offset: 2px; }
`;
