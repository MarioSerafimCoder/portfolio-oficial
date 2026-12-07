import type {JournalPost} from './journal';

// Shared display helpers must not import the generated article archive at runtime.
export const journalCategories = {
  'identidade-visual': 'Identidade visual', branding: 'Branding',
  'direcao-de-arte': 'Direção de arte', processo: 'Processo',
  tecnologia: 'Tecnologia', referencias: 'Referências',
} as const;

export const showJournalNavigation = true;

export function readingMinutes(post: JournalPost) {
  const words = post.content.flatMap(block => {
    if (block.type === 'paragraph') return [block.text ?? block.segments.map(segment => segment.text).join(' ')];
    if (block.type === 'heading' || block.type === 'quote') return [block.text];
    if (block.type === 'list') return block.items;
    return [];
  }).join(' ').trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 220));
}
