import type { SocialNetwork } from './social-network';

export interface SocialLink {
    network: SocialNetwork;
    url: string;
    /** Подпись для экранных дикторов и подсказки */
    label: string;
}
