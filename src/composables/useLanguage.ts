import { ref } from 'vue'

export type Language = 'en' | 'zh'

const currentLanguage = ref<Language>('en')

export function useLanguage() {
  const setLanguage = (lang: Language) => {
    currentLanguage.value = lang
    try { localStorage.setItem('preferred-language', lang) } catch { /* Private browsing may block storage. */ }
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }

  const toggleLanguage = () => {
    const newLang: Language = currentLanguage.value === 'en' ? 'zh' : 'en'
    setLanguage(newLang)
  }

  const initLanguage = () => {
    let saved
    try { saved = localStorage.getItem('preferred-language') } catch { /* Use browser language. */ }
    currentLanguage.value = saved === 'en' || saved === 'zh'
      ? saved
      : navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
    document.documentElement.lang = currentLanguage.value === 'zh' ? 'zh-CN' : 'en'
  }

  return {
    currentLanguage,
    setLanguage,
    toggleLanguage,
    initLanguage
  }
}
