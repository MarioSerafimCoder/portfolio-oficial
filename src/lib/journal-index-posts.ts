import type {JournalPost} from '@/content/journal';

/** The index needs searchable text and reading counts, not article-rendering ASTs.
 * Keep complete public bodies and translations, and never mutate source posts. */
export function journalIndexPosts(posts: readonly JournalPost[]): JournalPost[] {
  return posts.map(({markdownTree: _tree, translations, ...post}) => ({
    ...post,
    ...(translations?.en && {translations: {en: (() => {
      const {markdownTree: _englishTree, ...english} = translations.en;
      return english;
    })()}}),
  }));
}
