import { usePathname } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES } from "@/config/site";

const labels = {
  en: {
    notFound: "Page not found",
    failure: "Something went wrong",
    retry: "Try again",
    home: "Home",
  },
  de: {
    notFound: "Seite nicht gefunden",
    failure: "Ein Fehler ist aufgetreten",
    retry: "Erneut versuchen",
    home: "Zur Startseite",
  },
  es: {
    notFound: "Página no encontrada",
    failure: "Se ha producido un error",
    retry: "Volver a intentar",
    home: "Inicio",
  },
  fr: {
    notFound: "Page introuvable",
    failure: "Une erreur est survenue",
    retry: "Réessayer",
    home: "Accueil",
  },
  ru: {
    notFound: "Страница не найдена",
    failure: "Произошла ошибка",
    retry: "Повторить",
    home: "На главную",
  },
  ja: {
    notFound: "ページが見つかりません",
    failure: "エラーが発生しました",
    retry: "再試行",
    home: "ホームに戻る",
  },
  zh: {
    notFound: "未找到页面",
    failure: "发生错误",
    retry: "重试",
    home: "返回首页",
  },
};

export function useStatusLabels() {
  const code = usePathname().split("/")[1];
  const lang = LOCALES.find((item) => item === code) ?? DEFAULT_LOCALE;
  return { lang, ...labels[lang] };
}
