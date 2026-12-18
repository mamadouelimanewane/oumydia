import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Bath, Bed, Check, FileText, Mail, MapPin, Maximize, MessageCircle, Phone } from 'lucide-react';
import dynamic from 'next/dynamic';
import Brand from '@/components/layout/Brand';
import Gallery from '@/components/Gallery';
import ContactForm from '@/components/ContactForm';
import PropertyActions from './PropertyActions';
import PropertyIntelligencePanel from '@/components/noor/PropertyIntelligencePanel';
import { properties, rentalProperties } from '@/lib/data';
import { prisma } from '@/lib/prisma';
import styles from './page.module.css';

const VirtualTour = dynamic(() => import('@/components/VirtualTour'), { ssr: false });
const FlyoverMap = dynamic(() => import('@/components/map/FlyoverMap'), { ssr: false });

export const revalidate = 0;

function isStaticExampleId(id: string) {
    return /^\d+$/.test(id);
}

async function loadListing(id: string) {
    if (!isStaticExampleId(id)) {
        try {
            const listing = await prisma.property.findFirst({
                where: { id, status: 'ACTIVE' },
                include: { owner: { select: { name: true, phone: true, avatar: true } } },
            });
            if (listing) return { ...listing, demo: false };
        } catch (error) {
            console.error('Listing lookup failed', error);
        }
        return null;
    }
    const example = [...properties, ...rentalProperties].find(item => item.id === id);
    if (!example) return null;
    return {
        id, title: example.type, address: example.address, city: example.city,
        description: example.description, price: example.pricePerMonth || example.price,
        images: [example.imageUrl], bedrooms: example.beds, bathrooms: example.baths,
        surface: example.sqft, features: example.features || [], verified: false,
        transactionType: example.listingType === 'rent' ? 'RENT' : 'SALE',
        latitude: example.lat, longitude: example.lng, owner: null, demo: true,
    };
}

export default async function PropertyPage({ params }: { params: { id: string } }) {
    const property = await loadListing(params.id);
    if (!property) notFound();
    const phone = property.owner?.phone?.replace(/[^+\d]/g, '');
    const whatsapp = property.owner?.phone?.replace(/\D/g, '');
    const location = [property.address, property.city].filter(Boolean).join(', ');
    const coords: [number, number] | null = property.latitude !== null && property.longitude !== null
        ? [property.latitude, property.longitude] : null;
    const mapUrl = 'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent(coords ? coords.join(',') : location);
    const stats = [
        { icon: Bed, label: 'Chambres', value: property.bedrooms },
        { icon: Bath, label: 'Salles d’eau', value: property.bathrooms },
        { icon: Maximize, label: 'Surface', value: property.surface ? property.surface + ' m²' : null },
    ].filter(stat => stat.value !== null);

    return (
        <div className={styles.container}>
            <header className={styles.topbar}>
                <Link href="/search" aria-label="Retour à la recherche"><ArrowLeft size={24} aria-hidden="true" /></Link>
                <Brand className={styles.brand} />
                <PropertyActions id={property.id} title={property.title} />
            </header>
            <div className={styles.shell}>
                <Gallery images={property.images} title={property.title} verified={property.verified} />
                <article className={styles.panel}>
                    {property.demo && <p className={styles.demo}>Annonce de démonstration</p>}
                    <div className={styles.heading}>
                        <div><h1>{property.title}</h1><p><MapPin size={17} aria-hidden="true" /> {location}</p></div>
                        <strong className={styles.price}>{property.price.toLocaleString('fr-FR')} FCFA{property.transactionType === 'RENT' && <small> / mois</small>}</strong>
                    </div>
                    {stats.length > 0 && <dl className={styles.stats}>
                        {stats.map(({ icon: Icon, label, value }) => <div key={label}>
                            <Icon size={23} aria-hidden="true" /><dt>{label}</dt><dd>{value}</dd>
                        </div>)}
                    </dl>}
                    <section className={styles.section}>
                        <h2><FileText size={20} aria-hidden="true" /> Description</h2>
                        <p>{property.description}</p>
                    </section>
                    <div className={styles.split}>
                        {property.features.length > 0 && <section className={styles.section}>
                            <h2><Check size={21} aria-hidden="true" /> Caractéristiques</h2>
                            <ul>{property.features.map(feature => <li key={feature}><Check size={16} aria-hidden="true" />{feature}</li>)}</ul>
                        </section>}
                        <section className={styles.section}>
                            <h2><MapPin size={21} aria-hidden="true" /> Localisation</h2>
                            {coords && <FlyoverMap center={coords} zoom={15} height={175} />}
                            <a className="btn btn-outline" href={mapUrl} target="_blank" rel="noopener noreferrer">Voir sur la carte</a>
                        </section>
                    </div>
                </article>
                <PropertyIntelligencePanel
                    property={{
                        id: property.id,
                        title: property.title,
                        price: property.price,
                        surface: property.surface,
                        city: property.city,
                        address: property.address,
                        neighborhood: (property as any).neighborhood || null,
                        type: (property as any).type || null,
                        transactionType: property.transactionType,
                        verified: property.verified,
                        features: property.features,
                    }}
                />
                <details className={styles.panel}>
                    <summary>Visite virtuelle 3D</summary><VirtualTour />
                </details>
                {!property.demo && <section className={styles.panel} id="contact">
                    <ContactForm agentName={property.owner?.name || 'Propriétaire'} agentPhone={property.owner?.phone || ''}
                        agentImage={property.owner?.avatar || '/property-placeholder.svg'} propertyAddress={location} propertyId={property.id} />
                </section>}
            </div>
            {!property.demo && <nav className={styles.contactBar} aria-label="Contacter pour ce bien">
                {phone && <a className="btn btn-outline" href={'tel:' + phone}><Phone size={20} aria-hidden="true" /> Appeler</a>}
                {whatsapp && whatsapp.length >= 8 && <a className={styles.whatsapp} href={'https://wa.me/' + whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} aria-hidden="true" /> WhatsApp</a>}
                <a className="btn btn-primary" href="#contact"><Mail size={20} aria-hidden="true" /> Contacter</a>
            </nav>}
        </div>
    );
}