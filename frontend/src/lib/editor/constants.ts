/** Monaco editor language identifiers supported in the MVP. */
export type EditorLanguageId = "javascript" | "python" | "cpp";

export type EditorThemeId = "vs-dark" | "vs-light" | "hc-black";

export const EDITOR_LANGUAGES: { id: EditorLanguageId; label: string }[] = [
  { id: "javascript", label: "JavaScript" },
  { id: "python", label: "Python" },
  { id: "cpp", label: "C++" },
];

export const EDITOR_THEMES: { id: EditorThemeId; label: string }[] = [
  { id: "vs-dark", label: "Dark" },
  { id: "vs-light", label: "Light" },
  { id: "hc-black", label: "High contrast" },
];

export const DEFAULT_EDITOR_CODE: Record<EditorLanguageId, string> = {
  javascript: `function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(10));`,
  python: `def is_palindrome(text: str) -> bool:
    cleaned = "".join(c.lower() for c in text if c.isalnum())
    return cleaned == cleaned[::-1]

print(is_palindrome("Racecar"))`,
  cpp: `#include <vector>

int sum(const std::vector<int>& values) {
    int total = 0;
    for (int v : values) {
        total += v;
    }
    return total;
}`,
};

export const DEFAULT_EDITOR_LANGUAGE: EditorLanguageId = "javascript";
export const DEFAULT_EDITOR_THEME: EditorThemeId = "vs-dark";
