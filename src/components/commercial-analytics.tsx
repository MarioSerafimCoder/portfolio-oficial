'use client';
import {useEffect, useRef} from 'react';
import {usePathname} from 'next/navigation';
import {trackEvent} from '@/lib/analytics';

// Static slugs and pathnames only: never forward queries or visitor form fields.
export function CommercialAnalytics({allowed}: {allowed: boolean}) {
  const pathname = usePathname();
  const viewed = useRef('');
  useEffect(() => {
    if (!allowed) { viewed.current = ''; return; }
    const service = pathname.match(/^\/servicos\/(identidade-visual|design-editorial)$/)?.[1];
    if (service && viewed.current !== pathname) {
      viewed.current = pathname;
      trackEvent('service_view', {service, page_path: pathname});
    } else if (!service) viewed.current = '';
    const click = (event: MouseEvent) => {
      const link = (event.target as Element)?.closest?.('a[href]');
      if (!link) return;
      const url = new URL(link.getAttribute('href')!, location.href);
      const props = {page_path: pathname};
      if (url.protocol === 'mailto:' || (url.origin === location.origin && (url.pathname === '/contato' || url.pathname === '/en/contact' || url.hash === '#contato'))) trackEvent('contact_click', props);
      const targetService = url.pathname.match(/^\/servicos\/(identidade-visual|design-editorial)$/)?.[1];
      if (url.origin === location.origin && /^\/(en\/)?blog\//.test(pathname) && targetService) trackEvent('blog_to_service', {...props, service: targetService});
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [allowed, pathname]);
  return null;
}

