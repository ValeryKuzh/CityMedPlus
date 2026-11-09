const ID_NUMBER = /^room-(\d+)$/;

/** Следующий свободный id вида room-N. Занятые, в том числе уже удалённые в этой сессии, не повторяются. */
export function nextLocationId(usedIds: ReadonlySet<string>): string {
    let next = 1;
    usedIds.forEach((id) => {
        const match = ID_NUMBER.exec(id);
        if (match) next = Math.max(next, Number(match[1]) + 1);
    });
    while (usedIds.has(`room-${next}`)) next += 1;
    return `room-${next}`;
}
