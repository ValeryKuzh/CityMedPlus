import React, { useState, type FormEvent } from 'react';
import type { ContactInfo } from '@/shared/types';
import styles from './ContactSection.module.css';

interface ContactSectionProps {
    contact: ContactInfo;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ contact }) => {
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');
    const [message, setMessage] = useState('');
    // const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    // const [feedback, setFeedback] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        // setStatus('loading');
        //
        // try {
        //     //const response = await api.submitQuestion({ fullName, phone, message });
        //     const data = await response.json();
        //
        //     if (response.ok) {
        //         setStatus('success');
        //         setFeedback(data.message);
        //         setFullName('');
        //         setPhone('');
        //         setMessage('');
        //     } else {
        //         setStatus('error');
        //         setFeedback(data.message ?? 'Произошла ошибка.');
        //     }
        // } catch {
        //     setStatus('error');
        //     setFeedback('Не удалось отправить сообщение.');
        // }
    };

    return (
        <section id="contacts" className={styles.contactSection}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
                <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <span style={{
              background: '#e6f7f7',
              color: '#2c8c8c',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '0.85rem',
              fontWeight: 700
          }}>
            Связь с нами
          </span>
                    <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginTop: '12px', color: '#1e293b' }}>
                        Мы всегда на связи
                    </h2>
                    <p style={{ color: '#64748b', fontSize: '1rem', marginTop: '8px' }}>
                        Приходите в гости или звоните — мы рады помочь
                    </p>
                </div>

                <div className={styles.grid}>
                    <div className={styles.info}>
                        <div className={styles.card}>
                            <h3>Адрес</h3>
                            <p>{contact.address}</p>
                        </div>
                        <div className={styles.card}>
                            <h3>Телефоны</h3>
                            {contact.phones.map((p) => (
                                <a key={p} href={`tel:${p.replace(/[^\d+]/g, '')}`}>
                                    {p}
                                </a>
                            ))}
                        </div>
                        {contact.email && (
                            <div className={styles.card}>
                                <h3>Email</h3>
                                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                            </div>
                        )}
                        {contact.workingHours && (
                            <div className={styles.card}>
                                <h3>Режим работы</h3>
                                <p>{contact.workingHours}</p>
                            </div>
                        )}
                    </div>

                    <div className={styles.formWrap}>
                        <h3 className={styles.formTitle}>Задать вопрос</h3>
                        <p className={styles.formDesc}>
                            Заполните форму, и наш специалист свяжется с вами.
                        </p>
                        <form className={styles.form} onSubmit={handleSubmit}>
                            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                                <span>ФИО</span>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required
                                    style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem' }}
                                />
                            </label>
                            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                                <span>Телефон</span>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    required
                                    style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem' }}
                                />
                            </label>
                            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                                <span>Сообщение</span>
                                <textarea
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    required
                                    rows={4}
                                    style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', resize: 'vertical' }}
                                />
                            </label>
                            {/*{status === 'success' && <p className={styles.success}>{feedback}</p>}*/}
                            {/*{status === 'error' && <p className={styles.error}>{feedback}</p>}*/}
                            <button type="submit" className="btn btn--primary" disabled={status === 'loading'} style={{ padding: '12px', cursor: 'pointer' }}>
                                {status === 'loading' ? 'Отправка...' : 'Отправить'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};