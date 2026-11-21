
const QUOTES_API_URL =
  "https://dummyjson.com/quotes?limit=0&select=id,quote,author";

const RECENTLY_USED_LIMIT = 10;
const MIN_QUOTE_LENGTH = 15;
const MAX_QUOTE_LENGTH = 180;

// Keep quotes in memory so we don't request the entire collection
// every time someone starts a new game.
let cachedQuotes = null;
let quotesRequest = null;

// Remember the IDs of recently used quotes.
const recentlyUsedIds = [];

async function loadQuotes() {
  if (cachedQuotes) {
    return cachedQuotes;
  }

  // Reuse an existing request if multiple players request quotes
  // before the first request finishes.
  if (!quotesRequest) {
    quotesRequest = (async () => {
      const response = await fetch(QUOTES_API_URL, {
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(
          `Quote API returned status ${response.status}`
        );
      }

      const data = await response.json();

      if (!Array.isArray(data.quotes)) {
        throw new Error("The quote API returned an invalid response.");
      }

      const validQuotes = data.quotes
        .filter((item) => {
          return (
            item &&
            item.id !== undefined &&
            typeof item.quote === "string" &&
            item.quote.trim().length >= MIN_QUOTE_LENGTH &&
            item.quote.trim().length <= MAX_QUOTE_LENGTH &&
            /[A-Za-z]/.test(item.quote)
          );
        })
        .map((item) => ({
          id: item.id,
          quote: item.quote.trim(),
          author:
            typeof item.author === "string"
              ? item.author.trim()
              : "Unknown",
        }));

      if (validQuotes.length === 0) {
        throw new Error("No suitable quotes were found.");
      }

      cachedQuotes = validQuotes;

      return cachedQuotes;
    })().catch((error) => {
      // Allow another request if the API fails.
      quotesRequest = null;
      throw error;
    });
  }

  return quotesRequest;
}

export async function getRandomCryptogram() {
  const quotes = await loadQuotes();

  // Prefer quotes that haven't appeared recently.
  const availableQuotes = quotes.filter(
    (item) => !recentlyUsedIds.includes(item.id)
  );

  // Once the recent list is exhausted, start using quotes again.
  const quotePool =
    availableQuotes.length > 0 ? availableQuotes : quotes;

  const randomIndex = Math.floor(Math.random() * quotePool.length);
  const selectedQuote = quotePool[randomIndex];

  // Remember this quote to reduce immediate repeats.
  recentlyUsedIds.push(selectedQuote.id);

  if (recentlyUsedIds.length > RECENTLY_USED_LIMIT) {
    recentlyUsedIds.shift();
  }

  return {
    id: selectedQuote.id,
    quote: selectedQuote.quote,
    author: selectedQuote.author,
    source: "DummyJSON",
  };
}
