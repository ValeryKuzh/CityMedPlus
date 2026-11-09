import type { DayLoad } from '@/entities/booking';
import styles from '../ui/DoctorAvailability.module.css';

export const LOAD_CLASS: Record<DayLoad, string> = {
    Free: styles.free,
    Few: styles.few,
    Busy: styles.busy,
    None: styles.none,
};
