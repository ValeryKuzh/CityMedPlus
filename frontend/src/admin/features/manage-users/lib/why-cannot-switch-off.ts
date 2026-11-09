import type { IManagedUser } from '../model/managed-user';

/**
 * Почему учётную запись нельзя отключить или лишить прав администратора (null — можно).
 * Сервер проверяет то же самое; здесь это подсказка до запроса.
 */
export function whyCannotSwitchOff(user: IManagedUser, users: IManagedUser[], currentUserId: string | undefined): string | null {
    if (user.role !== 'Administrator' || !user.isActive) return null;
    if (user.id === currentUserId) return 'Себя отключить нельзя — это может сделать другой администратор.';
    const otherActiveAdmins = users.some((u) => u.id !== user.id && u.role === 'Administrator' && u.isActive);
    return otherActiveAdmins ? null : 'Это единственный активный администратор — отключить его нельзя.';
}
