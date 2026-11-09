import React from 'react';
import type { Messenger } from '@/shared/config';
import { Icon } from '@/shared/ui/icon';
import { Checkbox } from '@/admin/shared/ui/checkbox';
import { Field } from '@/admin/shared/ui/field';
import { contactKeys } from '../lib/contact-error-keys';
import { fieldProps } from '../lib/field-props';
import type { ContactErrors } from '../model/contact-errors';
import { MESSENGER_OPTIONS, PHONE_KIND_OPTIONS } from '../model/contact-options';
import type { IPhoneFormValues } from '../model/phone-form-values';
import styles from './ContactsForm.module.css';

interface IPhoneRowProps {
    locationId: string;
    index: number;
    phone: IPhoneFormValues;
    errors: ContactErrors;
    onChange: (phone: IPhoneFormValues) => void;
    onRemove: () => void;
}

export const PhoneRow: React.FC<IPhoneRowProps> = ({ locationId, index, phone, errors, onChange, onRemove }) => {
    const id = contactKeys.phone(locationId, index);

    const toggleMessenger = (messenger: Messenger, checked: boolean) =>
        onChange({ ...phone, messengers: checked ? [...phone.messengers, messenger] : phone.messengers.filter((item) => item !== messenger) });

    return (
        <div className={styles.phone}>
            <div className={styles.phoneMain}>
                <Field label={`Телефон ${index + 1}`} htmlFor={id} error={errors[id]}>
                    <input {...fieldProps(id, errors)} type="tel" value={phone.number} maxLength={32} placeholder="+375 (29) 000-00-00" onChange={(e) => onChange({ ...phone, number: e.target.value })} />
                </Field>
                <Field label="Тип" htmlFor={`${id}-kind`}>
                    <select
                        id={`${id}-kind`}
                        className="admin-input"
                        value={phone.kind}
                        onChange={(e) => {
                            const kind = e.target.value as IPhoneFormValues['kind'];
                            onChange({ ...phone, kind, messengers: kind === 'mobile' ? phone.messengers : [] });
                        }}
                    >
                        {PHONE_KIND_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </Field>
                <button type="button" className={styles.iconButton} onClick={onRemove} aria-label={`Удалить телефон ${index + 1}`}>
                    <Icon name="trash" size={18} strokeWidth={2} />
                </button>
            </div>
            {phone.kind === 'mobile' && (
                <div className={styles.messengers} role="group" aria-label={`Мессенджеры телефона ${index + 1}`}>
                    {MESSENGER_OPTIONS.map((option) => (
                        <Checkbox key={option.value} checked={phone.messengers.includes(option.value)} onChange={(checked) => toggleMessenger(option.value, checked)}>
                            {option.label}
                        </Checkbox>
                    ))}
                </div>
            )}
        </div>
    );
};
