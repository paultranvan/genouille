const numberFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });

/** French number: "92", "92,5". */
export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** Replaces each {name} with its value; unknown placeholders are left as is. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in values ? String(values[name]) : whole,
  );
}

/** Non-breaking space, built from its code so it stays visible in the source. */
export const NBSP = String.fromCharCode(0xa0);

/**
 * French typography: the space before ! ? ; : » and after « must not break,
 * or a line ends up starting with a lone punctuation mark.
 */
export function typeset(text: string): string {
  return text.replace(/ ([!?;:»])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`);
}

/** "de flexion", "d’étirements": the preposition elides before a vowel. */
export function withDe(label: string): string {
  const word = label.trim().toLowerCase();
  return /^[aeiouàâäéèêëîïôöùûüœ]/.test(word) ? `d’${word}` : `de ${word}`;
}

/** Picks one item; `rng` returns a number in [0, 1). */
export function pick<T>(items: readonly T[], rng: () => number): T {
  return items[Math.min(items.length - 1, Math.floor(rng() * items.length))]!;
}
