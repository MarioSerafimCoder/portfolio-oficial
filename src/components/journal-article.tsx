'use client';
import {JournalComments} from './journal-comments';
import {journalCoverUrl} from '@/lib/journal-cover-url';
import {useSiteTranslation} from '@/i18n/use-translation';
import {JournalImage} from './journal-image';
import {journalHeaderSummary} from '@/lib/journal-summary';
import { journalHeadings } from '@/lib/journal-headings';
import {readingMinutes} from '@/content/journal-display';
import type {JournalBlock, JournalPost} from '@/content/journal';
import { formatJournalDateLocale, journalCategoryLabels, journalCopy, journalPostForLocale } from '@/content/journal-i18n';
import { useJournalPreferences } from './journal-preferences';
import {MarkdownContent} from './markdown-content';
import { JournalAuthorSignature } from './journal-author-signature';
import { Newsletter } from './newsletter';
import { ReadingProgress } from './reading-progress';
import { trackEvent } from '@/lib/analytics';
function ArticleBlock({ block, id, sourceLabel }: {
    block: JournalBlock;
    id?: string;
    sourceLabel: string;
}) {
    const { i18nText, i18nHref } = useSiteTranslation();
    if (block.type === 'paragraph')
        return <p>{i18nText(block.segments ? block.segments.map((segment, index) => segment.href
                ? <a key={index} href={i18nHref(segment.href)} {...(/^https?:\/\//.test(segment.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{i18nText(segment.text)}</a>
                : <span key={index}>{i18nText(segment.text)}</span>) : block.text)}</p>;
    if (block.type === 'heading')
        return block.level === 2 ? <h2 id={id}>{i18nText(block.text)}</h2> : <h3 id={id}>{i18nText(block.text)}</h3>;
    if (block.type === 'list')
        return <ul>{i18nText(block.items.map(item => <li key={item}>{i18nText(item)}</li>))}</ul>;
    if (block.type === 'quote')
        return <blockquote><p>{i18nText(block.text)}</p>{i18nText(block.attribution && <cite>{i18nText(block.attribution)}</cite>)}</blockquote>;
    return <figure className={block.layout === 'wide' ? 'journal-figure-wide' : undefined}><JournalImage src={block.src} alt={i18nText(block.alt)} width={block.width} height={block.height} sizes={block.layout === 'wide' ? '(max-width: 700px) 100vw, 1100px' : '(max-width: 700px) 100vw, 740px'}/>{i18nText((block.caption || block.credit) && <figcaption>{i18nText(block.caption)}{i18nText(block.caption && block.credit && <span aria-hidden="true">{i18nText(" \u00B7 ")}</span>)}{i18nText(block.credit && <span>{i18nText(sourceLabel)}{i18nText(": ")}{i18nText(block.credit)}</span>)}</figcaption>)}</figure>;
}
export function JournalArticle({ post, latestPosts, canonicalUrl, authorPhoto }: {
    post: JournalPost;
    latestPosts: JournalPost[];
    canonicalUrl: string;
    authorPhoto?: string;
}) {
    const { i18nText, i18nHref } = useSiteTranslation();
    const { locale } = useJournalPreferences();
    const copy = journalCopy[locale];
    const view = journalPostForLocale(post, locale);
    const headings = journalHeadings(view.content);
    const headingIds = new Map(headings.map(heading => [heading.index, heading.id]));
    const backLabel = copy.back.replace(/^[←↵↩]\s*/, '');
    const textLanguage = view.translated ? undefined : 'pt-BR';
    const date = (post.publishAt || post.date).slice(0, 10);
    const readTime = readingMinutes({ ...post, content: view.content });
    const headerSummary = journalHeaderSummary(view.summary, view.content);
    return <main id="conteudo" className="journal-post-page"><ReadingProgress />
    <article><header className="journal-post-hero section-wrap"><div className="journal-post-head-inner">
      <a className="journal-back" href={i18nHref("/blog")}>{i18nText(backLabel)}</a>
      {i18nText(post.demo && <div className="journal-post-demo" role="note">{i18nText(copy.demo)}</div>)}
      <div className="journal-post-heading">
        <div className="journal-post-heading-title"><h1 lang={textLanguage}>{i18nText(view.title)}</h1></div>
        <div className="journal-post-heading-summary">
          <a className="journal-post-category" href={i18nHref(`/blog/categoria/${post.category}`)}>{i18nText(journalCategoryLabels[locale][post.category])}</a>
          <div className="journal-reading-meta"><time dateTime={date}>{formatJournalDateLocale(date, locale, true)}</time><span aria-hidden="true">·</span><span>{copy.reading(readTime)}</span></div>
          {headerSummary && <p lang={textLanguage}>{headerSummary}</p>}
          {i18nText(locale === 'en' && !view.translated && <p className="journal-language-note">{i18nText(copy.unavailable)}</p>)}
        </div>
      </div>
    </div></header><div className={`journal-article-wrap section-wrap${latestPosts.length ? '' : ' journal-article-wrap-no-related'}`}>
      <aside className="journal-article-sidebar" aria-label={i18nText(copy.authorKicker)}>
        <JournalAuthorSignature photo={authorPhoto} date={date} readingTime={readTime} title={i18nText(view.title)} url={post.status === 'published' && !post.demo ? canonicalUrl : undefined}/>
        <a className="journal-sidebar-back" href={i18nHref('/blog')}>
          <span aria-hidden="true">←</span>{copy.sidebarBack}
        </a>
      </aside>
      <div className="journal-article-column">
        <div className="journal-article-body">
          {i18nText(post.cover && <figure className="journal-article-cover">
            <JournalImage src={journalCoverUrl(post.cover.src)} alt={view.coverAlt || post.cover.alt} width={post.cover.width} height={post.cover.height}
              preload sizes="(max-width: 800px) 90vw, 740px"/>
          </figure>)}
          <div className="journal-article-content" lang={textLanguage}>{view.markdownTree?<MarkdownContent tree={view.markdownTree} title={view.title}/>:i18nText(view.content.map((block, index) => <ArticleBlock key={`${block.type}-${index}`} block={block} id={headingIds.get(index)} sourceLabel={copy.source}/>))}</div>
          {i18nText(post.sources && post.sources.length > 0 && <section className="journal-sources" aria-labelledby="journal-sources-title"><h2 id="journal-sources-title">{i18nText(copy.references)}</h2><ul>{i18nText(post.sources.map(source => <li key={source.url}><a href={i18nHref(source.url)} target="_blank" rel="noopener noreferrer">{i18nText(source.label)}</a></li>))}</ul></section>)}
        </div>
        {post.status==='published'&&!post.demo&&<JournalComments key={post.slug} slug={post.slug} locale={locale} privacyHref={i18nHref('/privacidade')}/>}
      </div>
    </div></article>
    {i18nText(latestPosts.length ? <section className="journal-post-next section-wrap" aria-labelledby="journal-latest-title">
      <div className="journal-post-next-heading"><h2 id="journal-latest-title">{locale === 'en' ? 'Other posts' : 'Outros posts'}</h2><a href={i18nHref('/blog')}>{locale === 'en' ? 'View all posts' : 'Ver todos os posts'} <span aria-hidden="true">↗</span></a></div>
      <div className="journal-related">{i18nText(latestPosts.map(item => {
                const suggestion = journalPostForLocale(item, locale);
                const itemDate = (item.publishAt || item.date).slice(0, 10);
                return <a className="journal-related-card" key={item.slug} href={i18nHref(`/blog/${item.slug}`)} onClick={() => trackEvent('journal_related_click', {from_slug: post.slug, to_slug: item.slug, category: item.category})}>
        <span className="journal-related-topline"><time dateTime={itemDate}>{i18nText(formatJournalDateLocale(itemDate, locale, true))}</time><span className="journal-related-category">{item.demo ? (locale === 'en' ? 'Test post' : 'Post de teste') : i18nText(journalCategoryLabels[locale][item.category])}</span></span>
        <span className="journal-related-image">
          {i18nText(item.cover ? <JournalImage src={journalCoverUrl(item.cover.src)} alt={suggestion.coverAlt||item.cover.alt} fill sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 400px" style={{ objectPosition: item.cover.position || 'center' }}/> : <span className="journal-related-cover-fallback" aria-hidden="true"><small>{i18nText("PAUSA DO CAF\u00C9")}</small><span>{i18nText(journalCategoryLabels[locale][item.category])}</span><strong>{i18nText(suggestion.title)}</strong></span>)}
        </span>
        <h3 lang={suggestion.translated ? undefined : 'pt-BR'}>{i18nText(suggestion.title)}</h3>
        <span className="journal-related-summary" lang={suggestion.translated ? undefined : 'pt-BR'}>{i18nText(suggestion.summary)}</span>
        <span className="journal-related-meta"><span><strong>{locale === 'en' ? 'Read post' : 'Ler post'}</strong> · {i18nText(copy.reading(readingMinutes({ ...item, content: suggestion.content })))}</span><span className="journal-related-arrow" aria-hidden="true">{i18nText("\u2197")}</span></span>
      </a>;
            }))}</div>
    </section> : null)}
    {locale === 'pt' && post.slug === 'o-novo-logo-da-caixa-e-a-pressa-de-ter-razao' && <aside className="section-wrap" aria-label="Do texto ao projeto"><p>Para ver como conceito e contexto orientam um sistema, conheça a <a className="text-link" href="/projetos/eduardo-noronha">identidade de Eduardo Noronha ↗</a> ou entenda o escopo de <a className="text-link" href="/servicos/identidade-visual">um projeto de identidade visual ↗</a>.</p></aside>}
    <Newsletter variant="article"/>
  </main>;
}
