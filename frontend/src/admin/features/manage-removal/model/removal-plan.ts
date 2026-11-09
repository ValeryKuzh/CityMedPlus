/** Что показать человеку перед удалением: запрет с причиной или подтверждение со списком последствий. */
export interface IRemovalPlan {
    title: string;
    /** Причина, по которой действие невозможно; тогда подтверждения нет */
    blocked: string | null;
    intro: string;
    lines: string[];
    outro?: string;
    confirmLabel: string;
}
