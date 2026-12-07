import type {MetadataRoute} from 'next';
import {projects} from '@/content/projects';
import {publishedJournalPosts, publishedJournalCategories, indexJournal} from '@/content/journal';
import {languagePeer} from '@/i18n/routes';
import {siteOrigin} from '@/lib/site-origin';
import {categoryIsIndexable} from '@/content/journal-taxonomy';
import type {JournalCategory} from '@/content/journal';
import {commercialSeoApproved, commercialServices} from '@/content/commercial-services';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/projetos', '/sobre', '/contato', '/privacidade', ...projects.map(project => `/projetos/${project.slug}`)];
  if (commercialSeoApproved) pages.push(...Object.keys(commercialServices).map(slug => `/servicos/${slug}`));
  const translatedBlog = publishedJournalPosts.some(post => post.translations?.en);
  if (indexJournal) pages.push('/blog', ...publishedJournalCategories.filter(category => categoryIsIndexable(publishedJournalPosts, category)).map(category => `/blog/categoria/${category}`));

  const entries = [
    ...pages.map(path => ({path, lastModified: path === '/privacidade' ? '2026-11-03' : undefined})),
    ...publishedJournalPosts.map(post => ({path: `/blog/${post.slug}`, lastModified: post.updatedAt || post.publishAt || post.date})),
  ];

  return entries.flatMap(({path, lastModified}) => {
    const category = path.startsWith('/blog/categoria/') ? path.slice('/blog/categoria/'.length) as JournalCategory : undefined;
    const en = (path === '/blog' && !translatedBlog) || (category && !categoryIsIndexable(publishedJournalPosts, category, 'en')) ? undefined : languagePeer(path, 'en');
    const ptUrl = new URL(path, siteOrigin).href;
    const enUrl = en && new URL(en, siteOrigin).href;
    const languages = {'pt-BR': ptUrl, ...(enUrl && {en: enUrl}), 'x-default': ptUrl};

    return [ptUrl, ...(enUrl ? [enUrl] : [])].map(url => ({
      url,
      ...(lastModified && {lastModified}),
      alternates: {languages},
    }));
  });
}
