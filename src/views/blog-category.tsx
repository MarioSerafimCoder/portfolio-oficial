import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {journalCategories,publishedJournalPosts,visibleJournalPosts,visibleJournalCategories,indexJournal,type JournalCategory} from '@/content/journal';
import {JournalIndex} from '@/components/journal-index';
import '@/app/blog/blog.css';
import {categoryIsIndexable,categoryIntroductions} from '@/content/journal-taxonomy';
import {journalIndexPosts} from '@/lib/journal-index-posts';

type Props={params:Promise<{slug:string}>};
export const dynamicParams=false;
export function generateStaticParams(){
  const categories=visibleJournalCategories;
  return categories.length?categories.map(slug=>({slug})):[{slug:'__sem-publicacoes__'}];
}
export async function generateMetadata({params,locale='pt'}:Props&{locale?:'pt'|'en'}):Promise<Metadata>{
  const {slug}=await params;
  const category=journalCategories[slug as JournalCategory];
  if(!category)return {robots:{index:false,follow:false}};
  const title=`${category} — Pausa do café`;
  const description=categoryIntroductions[locale][slug as JournalCategory];
  return {title,description,robots:{index:indexJournal&&categoryIsIndexable(publishedJournalPosts,slug as JournalCategory,locale),follow:true},alternates:{canonical:`/blog/categoria/${slug}`},openGraph:{title,description,url:`/blog/categoria/${slug}`}};
}
export default async function CategoryPage({params,locale='pt'}:Props&{locale?:'pt'|'en'}){
  const {slug}=await params;
  if(!journalCategories[slug as JournalCategory]||!visibleJournalPosts.some(post=>post.category===slug))notFound();
  return <JournalIndex posts={journalIndexPosts(visibleJournalPosts.filter(post=>locale==='pt'||post.translations?.en))} activeCategory={slug as JournalCategory}/>;
}
