/** "red hat" -> "a red hat", "orange hat" -> "an orange hat" (goes by the first letter) */
export function withArticle(text: string): string {
  return `${/^[aeiou]/i.test(text) ? 'an' : 'a'} ${text}`;
}

export function plural(noun: string): string {
  if (noun === 'scarf') return 'scarves';
  if (/[^aeiou]y$/.test(noun)) return `${noun.slice(0, -1)}ies`;
  return `${noun}s`;
}

/** "1 hot dog", "3 hot dogs" */
export function countOf(count: number, noun: string): string {
  return `${count} ${count === 1 ? noun : plural(noun)}`;
}
