import i18n, { type ReadCallback } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import ChainedBackend from "i18next-chained-backend";
import { initReactI18next } from "react-i18next";

class Backend extends ChainedBackend {
    override async read(lng: string, ns: string, callback: ReadCallback) {
        try {
            const object = await getLocalesResource(lng);
            const result = object[ns];
            callback(null, result);
        } catch (error) {
            callback(error as Error, { data: null });
        }
    }
}

/** Where the language chosen in the settings is kept. */
const LANGUAGE_KEY = "language";

/** Changes the language and remembers the choice; until then the game follows the system. */
export async function chooseLanguage(lng: string) {
    await i18n.changeLanguage(lng);
    localStorage.setItem(LANGUAGE_KEY, lng);
}

export const useI18n = async () => {
    if (!i18n.isInitialized) {
        return await i18n
            .use(Backend)
            .use(LanguageDetector)
            .use(initReactI18next)
            .init({
                debug: false,
                fallbackLng: "en",
                supportedLngs: ["en"],
                interpolation: {
                    escapeValue: false,
                },
                load: "currentOnly",
                detection: {
                    // The player's choice, then the language of the system (`it-IT` finds
                    // `it` in supportedLngs), then fallbackLng. Detection saves nothing: a
                    // saved guess would hide the languages added to the game later.
                    order: ["localStorage", "navigator"],
                    lookupLocalStorage: LANGUAGE_KEY,
                    caches: [],
                },
                missingInterpolationHandler(_text, value, _options) {
                    return value[1];
                },
            });
    }
};

function getLocalesResource(lng: string): Promise<Record<string, Record<string, string>>> {
    return import(`./../locales/${lng}.json`);
}

export async function downloadResourceToTranslate() {
    const lng = i18n.options.fallbackLng?.toString() || "en";
    const data = await getLocalesResource(lng);
    const jsonString = JSON.stringify(data);
    // download the save data as a JSON file
    const blob = new Blob([jsonString], { type: "application/json" });
    // download the file
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `strings_${lng}.json`;
    a.click();
}
