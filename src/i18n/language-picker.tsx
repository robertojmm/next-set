import { changeLanguage } from './actions';
import { LANGUAGES } from './language';
import { getLanguage, getTexts } from './server';
import { TEXTS } from './texts';

export async function LanguagePicker() {
  const [current, texts] = await Promise.all([getLanguage(), getTexts()]);

  return (
    <form>
      <fieldset aria-label={texts.language} className="flex rounded-full bg-neutral-800 p-1">
        {LANGUAGES.map(language => (
          <button
            key={language}
            type="submit"
            formAction={changeLanguage.bind(null, language)}
            lang={language}
            aria-label={TEXTS[language].languageName}
            aria-pressed={language === current}
            className={`h-9 min-w-11 cursor-pointer rounded-full px-3 font-semibold text-sm ${
              language === current ? 'bg-neutral-600' : 'text-neutral-400 hover:text-neutral-100'
            }`}
          >
            {language.toUpperCase()}
          </button>
        ))}
      </fieldset>
    </form>
  );
}
