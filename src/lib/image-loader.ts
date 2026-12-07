'use client';

import type {ImageLoaderProps} from 'next/image';

export default function imageLoader({src,width}:ImageLoaderProps) {
  const match=src.match(/^\/(media|images)\/(.+\.(?:webp|png|jpe?g))$/i);
  if(!match||src.includes('..')||match[2].startsWith('responsive/'))return src;
  return `/${match[1]}/responsive/${match[2]}/${width}.webp`;
}
