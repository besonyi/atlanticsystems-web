# English paths in every language, and no fallback to English

Addresses keep English path segments in every language (`/ro/services/cybersecurity`). The language is the only part that changes, so switching language is a simple prefix swap and addresses don't change when a title is translated. A page or article goes live in a language only once that language is filled in. The switcher hides missing versions, so English text never appears under `/ro/`, `/ru/` or `/fr/`. The root `/` always goes to `/en/` and does not look at the browser's language.

## Considered Options

- **Translated addresses:** a small gain in search for each language, but four addresses to keep per page and Cyrillic or transliterated addresses for Russian.
- **Falling back to English:** shows untranslated text under the wrong language tag, which hurts search and looks unfinished.
