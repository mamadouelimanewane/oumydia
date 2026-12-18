'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Home, Scale, Info, Mic, MicOff, Volume2 } from 'lucide-react';
import styles from './DiwaanBot.module.css';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    data?: any[];
}

export default function DiwaanBot() {
    const [isOpen, setIsOpen] = useState(false);
    const [voiceLang, setVoiceLang] = useState<'fr-FR' | 'wo-SN' | 'en-US'>('fr-FR');
    const [listening, setListening] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: 'Bonjour ! Je suis **Noor Immo AI**. Parlez ou écrivez en Français, Wolof ou Anglais pour vos recherches, frais de notaire et Passeports Fonciers.' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const suggestions = [
        { text: 'Passeport Foncier ?', icon: <Scale size={14} /> },
        { text: 'Dama bëgg terrain Diamniadio', icon: <Home size={14} /> },
        { text: 'Frais de notaire', icon: <Info size={14} /> },
    ];

    const toggleOpen = () => setIsOpen(!isOpen);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isLoading]);

    const speakText = (text: string) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        try {
            window.speechSynthesis.cancel();
            const clean = text.replace(/\*\*/g, '');
            const utterance = new SpeechSynthesisUtterance(clean);
            utterance.lang = voiceLang === 'en-US' ? 'en-US' : 'fr-FR';
            window.speechSynthesis.speak(utterance);
        } catch {
            // Ignore TTS errors in restricted environments
        }
    };

    const startVoiceInput = () => {
        if (typeof window === 'undefined') return;
        const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRec) {
            setInput((prev) => prev || (voiceLang === 'wo-SN' ? 'Dama bëgg terrain Diamniadio' : 'Quels terrains vérifiés à Diamniadio ?'));
            return;
        }
        try {
            const rec = new SpeechRec();
            rec.lang = voiceLang === 'en-US' ? 'en-US' : 'fr-FR';
            rec.interimResults = false;
            setListening(true);
            rec.onresult = (event: any) => {
                const transcript = event?.results?.[0]?.[0]?.transcript || '';
                if (transcript) setInput(transcript);
            };
            rec.onerror = () => setListening(false);
            rec.onend = () => setListening(false);
            rec.start();
        } catch {
            setListening(false);
        }
    };

    const handleSend = async (text?: string) => {
        const messageText = text || input;
        if (!messageText.trim() || isLoading) return;

        const newMessages: Message[] = [...messages, { role: 'user', content: messageText }];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/ai/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: newMessages.slice(-12).map((m) => ({ role: m.role, content: m.content })),
                }),
            });

            const data = await response.json();

            if (data.error) throw new Error(data.error);

            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    content: data.message,
                    data: data.data,
                },
            ]);
        } catch (err) {
            console.error(err);
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    content: 'Désolé, je rencontre une petite zone de turbulence technique. Posez-moi votre question à nouveau ?',
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const renderContent = (content: string) => {
        return content.split('**').map((part, i) =>
            i % 2 === 1 ? <strong key={i}>{part}</strong> : part,
        );
    };

    return (
        <div className={styles.container}>
            {isOpen ? (
                <div className={styles.chatWindow}>
                    <div className={styles.header}>
                        <div className={styles.headerInfo}>
                            <div className={styles.statusIcon}></div>
                            <div className={styles.title}>Noor Immo AI</div>
                            <Sparkles size={16} color="#FFD700" />
                            <select
                                aria-label="Langue vocale de l'assistant"
                                value={voiceLang}
                                onChange={(e) => setVoiceLang(e.target.value as any)}
                                style={{
                                    marginLeft: 6,
                                    background: 'rgba(255,255,255,0.16)',
                                    color: '#fff',
                                    border: '1px solid rgba(255,255,255,0.3)',
                                    borderRadius: 999,
                                    fontSize: '0.72rem',
                                    padding: '2px 7px',
                                }}
                            >
                                <option value="fr-FR" style={{ color: '#0f172a' }}>FR</option>
                                <option value="wo-SN" style={{ color: '#0f172a' }}>Wolof</option>
                                <option value="en-US" style={{ color: '#0f172a' }}>EN</option>
                            </select>
                        </div>
                        <button onClick={toggleOpen} className={styles.closeBtn} aria-label="Fermer l'assistant">
                            <X size={18} />
                        </button>
                    </div>

                    <div className={styles.messages}>
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`${styles.message} ${msg.role === 'assistant' ? styles.bot : styles.user}`}>
                                {renderContent(msg.content)}
                                {msg.role === 'assistant' && (
                                    <button
                                        type="button"
                                        onClick={() => speakText(msg.content)}
                                        aria-label="Écouter la réponse"
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: 4,
                                            marginLeft: 8,
                                            border: 0,
                                            background: 'transparent',
                                            color: '#0f2a4a',
                                            cursor: 'pointer',
                                            verticalAlign: 'middle',
                                        }}
                                    >
                                        <Volume2 size={14} aria-hidden="true" />
                                    </button>
                                )}

                                {msg.data && msg.data.length > 0 && (
                                    <div className={styles.propertyResults}>
                                        {msg.data.map((prop: any) => (
                                            <div key={prop.id} className={styles.propertyCard}>
                                                {prop.images && prop.images[0] && (
                                                    <img src={prop.images[0]} alt={prop.title} className={styles.propertyImg} />
                                                )}
                                                <div className={styles.propertyInfo}>
                                                    <div className={styles.propertyTitle}>{prop.title}</div>
                                                    <div className={styles.propertyPrice}>
                                                        {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(prop.price)}
                                                    </div>
                                                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{prop.city}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                        {isLoading && (
                            <div className={`${styles.message} ${styles.bot} ${styles.typing}`}>
                                <div className={styles.dot}></div>
                                <div className={styles.dot}></div>
                                <div className={styles.dot}></div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className={styles.inputArea}>
                        <div className={styles.suggestions}>
                            {suggestions.map((s, i) => (
                                <button
                                    key={i}
                                    className={styles.suggestionBtn}
                                    onClick={() => handleSend(s.text)}
                                >
                                    {s.icon} <span style={{ marginLeft: '4px' }}>{s.text}</span>
                                </button>
                            ))}
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className={styles.inputWrapper}>
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={voiceLang === 'wo-SN' ? 'Waxal walla bindal ci Wolof…' : 'Posez votre question (texte ou micro)...'}
                                className={styles.input}
                            />
                            <button
                                type="button"
                                onClick={startVoiceInput}
                                aria-label="Dictée vocale Français ou Wolof"
                                title="Dictée vocale FR / Wolof"
                                style={{
                                    border: 0,
                                    background: listening ? '#f4c44e' : 'transparent',
                                    color: listening ? '#071e38' : '#0f2a4a',
                                    borderRadius: '999px',
                                    width: 34,
                                    height: 34,
                                    display: 'grid',
                                    placeItems: 'center',
                                    cursor: 'pointer',
                                }}
                            >
                                {listening ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
                            </button>
                            <button type="submit" className={styles.sendBtn} disabled={isLoading || !input.trim()} aria-label="Envoyer">
                                <Send size={18} />
                            </button>
                        </form>
                    </div>
                </div>
            ) : (
                <button onClick={toggleOpen} className={styles.floatBtn} aria-label="Ouvrir l'assistant vocal IA">
                    <MessageCircle size={32} />
                    <span className={styles.tooltip}>Assistant Vocal IA (FR / Wolof)</span>
                </button>
            )}
        </div>
    );
}
