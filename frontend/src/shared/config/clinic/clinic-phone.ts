import type { Messenger } from './messenger';

export interface ClinicPhone {
    /** В формате для показа: +375 (1716) 0-00-01 */
    number: string;
    kind: 'city' | 'mobile';
    messengers?: Messenger[];
}
