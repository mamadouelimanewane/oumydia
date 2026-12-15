'use client';

import { usePathname } from 'next/navigation';
import ShareGuide from '@/app/guides/GuideShareButton';
import { guides } from '@/lib/guide-directory';
import styles from './guides.module.css';

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const guide = guides.find((item) => pathname === '/guides/' + item.id && !item.steps);

    return (
        <>
            {children}
            {guide && (
                <div className={styles.wrap} style={{ paddingBottom: '72px' }}>
                    <div className={styles.shareBar}>
                        <span style={{ fontSize: '0.9rem', color: '#475569', fontWeight: 600 }}>
                            Partager ce guide pratique : {guide.title}
                        </span>
                        <ShareGuide title={guide.title} className={styles.shareBtn} />
                    </div>
                </div>
            )}
        </>
    );
}
