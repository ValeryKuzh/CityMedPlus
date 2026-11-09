import type { NewsBlock } from '../model/news-block';

/** Разбирает текст новости на абзацы, подзаголовки («## ») и списки («- »). Ничего не трактует как HTML. */
export function parseNewsBody(body: string): NewsBlock[] {
    const blocks: NewsBlock[] = [];
    let paragraph: string[] = [];
    let list: string[] = [];

    const flush = () => {
        if (paragraph.length > 0) blocks.push({ type: 'paragraph', text: paragraph.join(' ') });
        if (list.length > 0) blocks.push({ type: 'list', items: list });
        paragraph = [];
        list = [];
    };

    for (const rawLine of body.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (line === '') {
            flush();
        } else if (line.startsWith('## ')) {
            flush();
            blocks.push({ type: 'heading', text: line.slice(3).trim() });
        } else if (line.startsWith('- ')) {
            if (paragraph.length > 0) flush();
            list.push(line.slice(2).trim());
        } else {
            if (list.length > 0) flush();
            paragraph.push(line);
        }
    }
    flush();

    return blocks;
}
