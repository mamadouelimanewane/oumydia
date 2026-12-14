import Link from 'next/link';
import { notFound } from 'next/navigation';
import ShareGuide from '@/app/guides/GuideShareButton';
import { guides, categories } from '@/lib/guide-directory';
import ui from '../../directory.module.css';

export default function GuidePage({params}: {params:{slug:string}}) {
    const guide = guides.find(item => item.id === params.slug && item.steps);
    if (!guide?.steps) notFound();
    return <article className={ui.wrap+' '+ui.article}>
        <Link href="/guides">← Tous les guides</Link>
        <img className={ui.photo} src={guide.image} alt="" />
        <p>{categories[guide.category]}</p><h1>{guide.title}</h1><p>{guide.description}</p>
        <h2>Étapes à suivre</h2><ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
        <ShareGuide title={guide.title}/>
    </article>;
}