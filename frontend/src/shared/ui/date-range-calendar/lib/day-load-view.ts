import type { DayLoad } from '@/entities/booking';
import type { IconName } from '@/shared/ui/icon';

export const LOAD_ICON: Partial<Record<DayLoad, IconName>> = { Free: 'check', Few: 'clock', Busy: 'close' };

export const LOAD_ORDER: DayLoad[] = ['Free', 'Few', 'Busy', 'None'];
