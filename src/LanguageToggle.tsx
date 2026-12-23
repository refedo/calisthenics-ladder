import {setLanguage,useLanguage,tr} from './i18n';
export function LanguageToggle(){
 const language=useLanguage();
 return <div className="language-switch" role="group" aria-label={tr('Language')} dir="ltr">
  <button type="button" lang="en" aria-pressed={language==='en'} onClick={()=>setLanguage('en')}>EN</button>
  <button type="button" lang="ar" aria-pressed={language==='ar'} onClick={()=>setLanguage('ar')}>العربية</button>
 </div>;
}
