import { QUOTES } from "./quotes.js";

const STORAGE_KEY = "quoteGeneratorState";

const categoryButtons = document.querySelectorAll(".category-btn");
const quoteTextEl = document.getElementById("quote-text");
const quoteAuthorEl = document.getElementById("quote-author");
const newQuoteBtn = document.getElementById("new-quote-btn");

let activeCategoryId = null;
let currentQuote = null;
let lastQuoteIndex = -1;

function selectCategory(id, { save = true, keepQuote = false } = {}) {
  if (!QUOTES[id]) return;

  const categoryChanged = activeCategoryId !== id;
  activeCategoryId = id;

  categoryButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === id);
  });

  newQuoteBtn.disabled = false;

  if (categoryChanged && !keepQuote) {
    lastQuoteIndex = -1;
    renderQuote(null);
  }

  if (save) {
    saveState();
  }
}

function getRandomQuote(categoryId) {
  const quotes = QUOTES[categoryId].quotes;
  if (quotes.length === 0) return null;

  if (quotes.length === 1) {
    lastQuoteIndex = 0;
    return quotes[0];
  }

  let index;
  do {
    index = Math.floor(Math.random() * quotes.length);
  } while (index === lastQuoteIndex);

  lastQuoteIndex = index;
  return quotes[index];
}

function renderQuote(quote) {
  if (!quote) {
    quoteTextEl.textContent = "Select a category to get started.";
    quoteTextEl.classList.add("empty");
    quoteAuthorEl.textContent = "";
    currentQuote = null;
    return;
  }

  currentQuote = quote;
  quoteTextEl.textContent = `"${quote.text}"`;
  quoteTextEl.classList.remove("empty");
  quoteAuthorEl.textContent = `— ${quote.author}`;
}

function saveState() {
  if (!activeCategoryId) return;

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        categoryId: activeCategoryId,
        quote: currentQuote,
      })
    );
  } catch {
    // Ignore storage errors (private browsing, quota, etc.)
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const state = JSON.parse(raw);
    if (!state?.categoryId || !QUOTES[state.categoryId]) return null;

    if (
      state.quote &&
      typeof state.quote.text === "string" &&
      typeof state.quote.author === "string"
    ) {
      return state;
    }

    return { categoryId: state.categoryId, quote: null };
  } catch {
    return null;
  }
}

function generateQuote() {
  if (!activeCategoryId) return;

  const quote = getRandomQuote(activeCategoryId);
  renderQuote(quote);
  saveState();
}

categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectCategory(btn.dataset.category);
  });
});

newQuoteBtn.addEventListener("click", generateQuote);

const saved = loadState();
if (saved) {
  selectCategory(saved.categoryId, { save: false, keepQuote: true });

  if (saved.quote) {
    const quotes = QUOTES[saved.categoryId].quotes;
    lastQuoteIndex = quotes.findIndex(
      (q) => q.text === saved.quote.text && q.author === saved.quote.author
    );
    renderQuote(saved.quote);
  } else {
    renderQuote(null);
  }
} else {
  renderQuote(null);
}
