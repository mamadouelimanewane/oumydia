'use client';

import { usePathname } from 'next/navigation';
import ShareGuide from '@/app/guides/GuideShareButton';
import { guides } from '@/lib/guide-directory';
import ui from '../directory.module.css';

export default function GuidesLayout({children}: {children: React.ReactNode}) {
    const pathname = usePathname();
    const guide = guides.find(item => pathname === '/guides/' + item.id && !item.steps);
    return <>{children}{guide && <div className={ui.wrap+' '+ui.body}><ShareGuide title={guide.title}/></div>}</>;
}