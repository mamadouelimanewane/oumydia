import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Clock, FileCheck2, Lightbulb } from 'lucide-react';
import ShareGuide from '@/app/guides/GuideShareButton';
import { categories, guides } from '@/lib/guide-directory';
import styles from '../guides.module.css';

export default function GuidePage({ params }: { params: { slug: string } }) {
    const guide = guides.find((item) => item.id === params.slug && item.steps);
    if (!guide?.steps) notFound();

    return (
        <div className={styles.articlePage}>
            <div className={styles.wrap}>
                <Link className={styles.backLink} href="/guides">
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>Tous les guides</span>
                </Link>

                <article className={styles.articleCard}>
                    <div className={styles.articleHero}>
                        <img src={guide.image} alt={guide.title} />
                    </div>

                    <div className={styles.articleBody}>
                        <div className={styles.articleHeaderMeta}>
                            <span className={styles.catBadge}>{categories[guide.category]}</span>
                            <span className={styles.readBadge}>
                                <Clock size={13} aria-hidden="true" />
                                <span>Lecture : {guide.readTime}</span>
                            </span>
                            <span className={styles.legalTag}>
                                <CheckCircle2 size={13} aria-hidden="true" />
                                <span>{guide.legalRef}</span>
                            </span>
                        </div>

                        <h1>{guide.title}</h1>
                        <p className={styles.articleDesc}>{guide.description}</p>

                        <h2 className={styles.sectionTitle} style={{ marginBottom: '16px' }}>
                            Étapes à suivre
                        </h2>
                        <ol className={styles.stepsList}>
                            {guide.steps.map((step) => (
                                <li key={step}>{step}</li>
                            ))}
                        </ol>

                        {(guide.documents?.length || guide.tips?.length) && (
                            <div className={styles.checklistGrid}>
                                {guide.documents && guide.documents.length > 0 && (
                                    <section className={styles.infoPanel} aria-label="Pièces et documents à préparer">
                                        <h3>
                                            <FileCheck2 size={17} aria-hidden="true" />
                                            <span>Documents à vérifier</span>
                                        </h3>
                                        <ul>
                                            {guide.documents.map((doc) => (
                                                <li key={doc}>{doc}</li>
                                            ))}
                                        </ul>
                                    </section>
                                )}

                                {guide.tips && guide.tips.length > 0 && (
                                    <section className={`${styles.infoPanel} ${styles.tipPanel}`} aria-label="Conseils pratiques">
                                        <h3>
                                            <Lightbulb size={17} aria-hidden="true" />
                                            <span>Conseil pratique NOOR IMMO</span>
                                        </h3>
                                        <ul>
                                            {guide.tips.map((tip) => (
                                                <li key={tip}>{tip}</li>
                                            ))}
                                        </ul>
                                    </section>
                                )}
                            </div>
                        )}

                        <div className={styles.shareBar}>
                            <span style={{ fontSize: '0.88rem', color: '#475569', fontWeight: 600 }}>
                                Ce guide vous est utile ? Partagez-le avec votre entourage ou votre notaire.
                            </span>
                            <ShareGuide title={guide.title} className={styles.shareBtn} />
                        </div>
                    </div>
                </article>
            </div>
        </div>
    );
}
