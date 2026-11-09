import type { NewsBlock } from '../model/news-block';

/**
 * Текст статьи в блоки. Абзацы разделены пустой строкой, строка «## » начинает подзаголовок,
 * подряд идущие строки «- » собираются в список. HTML не разбирается, всё остаётся текстом.
 */
export function parseNewsBody(body: string): NewsBlock[] {
    const blocks: NewsBlock[] = [];
    let paragraph: string[] = [];
    let list: string[] = [];

    const flushParagraph = () => {
        if (paragraph.length > 0) blocks.push({ type: 'paragraph', text: paragraph.join('\n') });
        paragraph = [];
    };
    const flushList = () => {
        if (list.length > 0) blocks.push({ type: 'list', items: list });
        list = [];
    };

    for (const rawLine of body.replace(/\r\n?/g, '\n').split('\n')) {
        const line = rawLine.trim();
        if (line === '') {
            flushParagraph();
            flushList();
        } else if (line.startsWith('## ')) {
            flushParagraph();
            flushList();
            const text = line.slice(3).trim();
            if (text) blocks.push({ type: 'heading', text });
        } else if (line.startsWith('- ')) {
            flushParagraph();
            const text = line.slice(2).trim();
            if (text) list.push(text);
        } else {
            flushList();
            paragraph.push(line);
        }
    }
    flushParagraph();
    flushList();

    return blocks;
}
