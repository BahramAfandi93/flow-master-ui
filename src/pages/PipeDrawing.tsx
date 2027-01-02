import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '@/components/Header';
import { movePipes } from '@/lib/movePipes';

/**
 * The drawing program is a separate static page in public/pipe-app.
 * It shares this site's origin, so it gets the language by message and keeps its objects in localStorage.
 */
const PipeDrawing = () => {
  const { t, i18n } = useTranslation();
  const frame = useRef<HTMLIFrameElement>(null);
  const lang = (i18n.resolvedLanguage ?? 'en').slice(0, 2);

  // The address is set once: a new one would reload the program and lose the input
  const [src] = useState(() => {
    movePipes();
    return `/pipe-app/index.html?embed=1&lang=${lang}`;
  });

  const sendLang = () => frame.current?.contentWindow?.postMessage({ lang }, window.location.origin);

  useEffect(sendLang, [lang]);

  return (
    <div className="h-dvh bg-background pt-16">
      <Header />
      <iframe ref={frame} src={src} title={t('pipe.title')} onLoad={sendLang} className="block h-full w-full border-0" />
    </div>
  );
};

export default PipeDrawing;
