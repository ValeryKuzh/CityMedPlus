/** Часть текста статьи после разбора: подзаголовок, абзац или список. */
export type NewsBlock =
    | { type: 'heading'; text: string }
    | { type: 'paragraph'; text: string }
    | { type: 'list'; items: string[] };
