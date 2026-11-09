import type { ClinicPhone, Messenger } from '@/shared/config';

export interface IPhoneFormValues {
    number: string;
    kind: ClinicPhone['kind'];
    messengers: Messenger[];
}
