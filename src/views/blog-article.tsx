import {journalCoverUrl} from '@/lib/journal-cover-url';
import {createTranslator} from '@/i18n/translate';
import type {SiteLocale} from '@/i18n/routes';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getVisibleJournalPost, relatedJournalPosts, visibleJournalPosts } from '@/content/journal';
import { JournalArticle } from '@/components/journal-article';
import '@/app/blog/blog.css';
import '@/app/blog/article-reading.css';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '@/content/site';
import {journalPostForLocale} from '@/content/journal-i18n';
import {localizedHref} from '@/i18n/routes';
import {siteOrigin} from '@/lib/site-origin';
type Props = {
    params: Promise<{
        slug: string;
    }>;
};
export const dynamicParams = false;
export function generateStaticParams() {
    // A exportação estática exige ao menos um parâmetro. Enquanto o blog estiver
    // vazio, esta rota reservada gera apenas um 404 e não entra na navegação/sitemap.
    return visibleJournalPosts.length
        ? visibleJournalPosts.map(({ slug }) => ({ slug }))
        : [{ slug: '__sem-publicacoes__' }];
}
export async function generateMetadata({ params,locale='pt' }: Props&{locale?:SiteLocale}): Promise<Metadata> {
    const { slug } = await params;
    const post = getVisibleJournalPost(slug);
    if (!post)
        return { robots: { index: false, follow: false } };
    const view=journalPostForLocale(post,locale);
    const title = view.seo?.title || view.title;
    const description = view.seo?.description || view.summary;
    if (post.status !== 'published' || post.demo)
        return { title, description, robots: { index: false, follow: false } };
    const image = post.cover ? journalCoverUrl(post.cover.src) : '/og.png';
    return { title, description, alternates: { canonical: `/blog/${slug}` }, openGraph: { type: 'article', title, description, url: `/blog/${slug}`, images: [{ url: image, alt: view.coverAlt || view.title }], publishedTime: post.publishAt || post.date, ...(post.updatedAt ? { modifiedTime: post.updatedAt } : {}), authors: ['Mário Serafim'] }, twitter: { card: 'summary_large_image', title, description, images: [image] } };
}
export default async function JournalPost({ params, locale = "pt" }: Props & {
    locale?: SiteLocale;
}) {
    const { i18nText, i18nHref } = createTranslator(locale);
    const { slug } = await params;
    const post = getVisibleJournalPost(slug);
    if (!post)
        notFound();
    if(locale==='en'&&!post.translations?.en)notFound();
    const view=journalPostForLocale(post,locale);
    const candidates = visibleJournalPosts.filter(item => locale === 'pt' || item.translations?.en);
    const contextualPosts = relatedJournalPosts(post, candidates, 3);
    // Continue reading even when there are no category/tag matches.
    const latestPosts = [...contextualPosts, ...candidates.filter(item => item.slug !== post.slug && !contextualPosts.some(match => match.slug === item.slug))].slice(0, 3);
    const homeUrl = new URL(locale === 'en' ? '/en' : '/', siteOrigin).href;
    const blogUrl = new URL(localizedHref('/blog', locale), siteOrigin).href;
    const canonicalUrl = new URL(localizedHref(`/blog/${post.slug}`, locale), siteOrigin).href;
    const structuredData = [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        url: canonicalUrl,
        mainEntityOfPage: {'@type': 'WebPage', '@id': canonicalUrl},
        headline: view.title,
        description: view.summary,
        datePublished: post.publishAt || post.date,
        ...(post.updatedAt && {dateModified: post.updatedAt}),
        ...(post.cover && {image: {
          '@type': 'ImageObject',
          url: new URL(journalCoverUrl(post.cover.src), siteOrigin).href,
        }}),
        inLanguage: locale === 'en' ? 'en' : 'pt-BR',
        author: {'@type': 'Person', '@id': `${siteOrigin}/#person`, name: site.name, url: homeUrl, jobTitle: locale === 'en' ? 'Art director' : 'Diretor de arte', sameAs: [site.linkedin]},
        isPartOf: {'@type': 'Blog', name: 'Pausa do café', url: blogUrl},
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {name: locale === 'en' ? 'Home' : 'Início', item: homeUrl},
          {name: 'Pausa do café', item: blogUrl},
          {name: view.title, item: canonicalUrl},
        ].map((item, index) => ({'@type': 'ListItem', position: index + 1, ...item})),
      },
    ];
    const authorPhoto = existsSync(join(process.cwd(), 'public', site.authorPhoto.replace(/^\//, ''))) ? site.authorPhoto : undefined;
    return <>{i18nText(post.status === 'published' && !post.demo && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}/>)}<JournalArticle post={post} latestPosts={latestPosts} canonicalUrl={canonicalUrl} authorPhoto={authorPhoto}/></>;
}
