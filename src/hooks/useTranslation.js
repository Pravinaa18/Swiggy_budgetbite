import { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { translations } from '../data/translations';

export function useTranslation() {
  const { language } = useContext(AppContext);
  const dict = translations[language] || translations.en;

  const t = (path) => {
    const parts = path.split('.');
    let cur = dict;
    for (const p of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, p)) {
        cur = cur[p];
      } else {
        // Fallback to English
        let enCur = translations.en;
        for (const ep of parts) {
          enCur = enCur?.[ep];
        }
        return typeof enCur === 'string' ? enCur : path;
      }
    }
    return typeof cur === 'string' ? cur : path;
  };

  return { t, language };
}
