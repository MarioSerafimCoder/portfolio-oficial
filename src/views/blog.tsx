import type {Metadata} from 'next';
import {visibleJournalPosts,indexJournal} from '@/content/journal';
import {JournalIndex} from '@/components/journal-index';
import {siteOrigin} from '@/lib/site-origin';
import {site} from '@/content/site';
import {journalIndexPosts} from '@/lib/journal-index-posts';
import '@/app/blog/blog.css';

export const metadata: Metadata = {
  title: 'Pausa do café — textos sobre design e direção de arte',
  description: 'Reflexões de Mário Serafim sobre design, direção de arte, branding, processos criativos, tecnologia e referências.',
  robots:{index:indexJournal,follow:true},
  alternates: {canonical: '/blog', types: {'application/rss+xml': '/feed.xml'}},
  openGraph: {title: 'Pausa do café — Mário Serafim', description: 'Reflexões sobre o mundo criativo por Mário Serafim.', url: '/blog', type: 'website',images:[{url:'/og.png',alt:'Pausa do café, blog de Mário Serafim'}]},
  twitter:{card:'summary_large_image',title:'Pausa do café — Mário Serafim',description:'Reflexões sobre design e direção de arte.',images:['/og.png']},
};

export default function BlogPage({locale='pt'}:{locale?:'pt'|'en'}={}) {
  const base = locale === 'en' ? '/en' : '';
  const blog = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Pausa do café',
    url: new URL(`${base}/blog`, siteOrigin).href,
    inLanguage: locale === 'en' ? 'en' : 'pt-BR',
    author: {'@type': 'Person', name: site.name, url: new URL(base || '/', siteOrigin).href},
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(blog).replace(/</g, '\\u003c')}}/>
    <JournalIndex posts={journalIndexPosts(visibleJournalPosts.filter(post=>locale==='pt'||post.translations?.en))}/>
  </>;
}
