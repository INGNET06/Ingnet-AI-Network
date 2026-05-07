import { createContext, useContext, useState, ReactNode } from "react";

type Lang = "ru" | "en";

const RU: Record<string, string> = {
  nav_weekly: "Еженедельные", nav_general: "Общий", nav_vip: "VIP", nav_other: "Другие", nav_engineer: "Инженер",
  theme_default: "Обычная", theme_steampunk: "Стимпанк", theme_cyberneon: "КиберНеон", theme_void: "Войд", theme_sakura: "Сакура",
  copy: "Скопировать", copied: "Скопировано", copy_all: "Скопировать всё", download: "Скачать", ping: "Пинг", qr: "QR",
  locked: "Заблокировано", unlock: "Разблокировать", password_protected: "Защищено паролем", enter_password: "Введите пароль",
  protocol: "Протокол", label: "Метка", day: "День", expires: "Истекает", copy_count: "Копий",
  source: "Источник", manual: "Вручную", github: "GitHub", file_src: "Файл",
  search: "Поиск...", filter_all: "Все протоколы", filter_day_all: "Все дни",
  monday: "Понедельник", tuesday: "Вторник", wednesday: "Среда", thursday: "Четверг",
  friday: "Пятница", saturday: "Суббота", sunday: "Воскресенье", today: "Сегодня",
  vip_login: "VIP-доступ", vip_code_placeholder: "Введите VIP-код...", vip_verify: "Подтвердить",
  vip_welcome: "Добро пожаловать", vip_premium_until: "Премиум до",
  vip_device_bound: "Устройство привязано", vip_device_unbound: "Не привязано",
  vip_referral: "Реферальный код", vip_share: "Поделиться", vip_keys_title: "Ваши ключи", vip_memo: "Памятка",
  vip_error_invalid: "Неверный код", vip_error_expired: "Код истёк", vip_error_device: "Устройство заблокировано",
  vip_device_policy: "VIP-код привязан к одному устройству. Другие устройства не смогут войти. Для смены устройства обратитесь к администратору.",
  vip_logins: "Входов", vip_keys_copied: "Ключей скопировано", vip_last_login: "Последний вход", vip_days_left: "Дней осталось",
  engineer_title: "Инженерное меню", engineer_password: "Командная фраза", engineer_enter: "Авторизация",
  engineer_attempt: "Попытка", engineer_warning: "Следующая ошибка заблокирует систему на 30 минут",
  engineer_lockout: "СИСТЕМА ЗАБЛОКИРОВАНА", engineer_lockout_desc: "Превышено число попыток. Повторите через:",
  engineer_tabs_keys: "Ключи", engineer_tabs_vip: "VIP", engineer_tabs_stats: "Статистика",
  engineer_tabs_github: "GitHub", engineer_tabs_ai: "ИИ-модули", engineer_tabs_patches: "Патчи", engineer_tabs_aidev: "AI Dev",
  keys_add: "Добавить ключ", keys_parse_github: "Парсить GitHub", keys_day: "День",
  keys_label: "Метка", keys_value: "Значение ключа", keys_password: "Пароль (опц.)",
  keys_expires: "Истекает", keys_protocol: "Протокол", keys_save: "Сохранить",
  keys_cancel: "Отмена", keys_delete: "Удалить", keys_edit: "Редактировать", keys_empty: "Нет ключей",
  vip_add_user: "Добавить VIP", vip_nickname: "Имя", vip_telegram: "Telegram", vip_code_field: "Код",
  vip_expires: "Истекает", vip_unbind: "Отвязать устройство", vip_delete: "Удалить", vip_add_key: "Добавить ключ", vip_empty: "Нет VIP-пользователей",
  stats_title: "Статистика и безопасность", stats_admin_attempts: "Попытки входа (admin)", stats_vip_logins: "VIP-входы", stats_tokens: "Токены исчерпаны", stats_recent: "Последние события",
  ai_title: "ИИ-модули", ai_chat_enabled: "ИИ-чат включён", ai_provider: "Провайдер", ai_key: "API-ключ",
  ai_base_url: "Базовый URL", ai_model: "Модель", ai_system_prompt: "Системный промпт", ai_temperature: "Температура",
  ai_save: "Сохранить", ai_test: "Тест связи", ai_dev_mode: "AI Dev Mode", ai_time_machine: "AI Time Machine", ai_api_manager: "API Manager",
  patches_title: "Патчи AI Dev", patches_empty: "Нет патчей", patches_undo_last: "Отменить последний", patches_delete_all: "Удалить все", patches_applied: "Применён", patches_disabled: "Отключён",
  github_url: "GitHub URL", github_save: "Сохранить", github_parse: "Парсить", github_import: "Импортировать",
  github_preview: "Предпросмотр", github_select_all: "Выбрать все", github_deselect: "Снять все",
  announcement_dismiss: "Закрыть", download_sources: "Скачать исходники", restore_prompt: "Промпт восстановления",
  no_data: "Нет данных", loading: "Загрузка...", error: "Ошибка",
};

const EN: Record<string, string> = {
  nav_weekly: "Weekly", nav_general: "General", nav_vip: "VIP", nav_other: "Other", nav_engineer: "Engineer",
  theme_default: "Default", theme_steampunk: "Steampunk", theme_cyberneon: "CyberNeon", theme_void: "Void", theme_sakura: "Sakura",
  copy: "Copy", copied: "Copied", copy_all: "Copy All", download: "Download", ping: "Ping", qr: "QR",
  locked: "Locked", unlock: "Unlock", password_protected: "Password protected", enter_password: "Enter password",
  protocol: "Protocol", label: "Label", day: "Day", expires: "Expires", copy_count: "Copies",
  source: "Source", manual: "Manual", github: "GitHub", file_src: "File",
  search: "Search...", filter_all: "All protocols", filter_day_all: "All days",
  monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday",
  friday: "Friday", saturday: "Saturday", sunday: "Sunday", today: "Today",
  vip_login: "VIP Access", vip_code_placeholder: "Enter VIP code...", vip_verify: "Verify",
  vip_welcome: "Welcome", vip_premium_until: "Premium until",
  vip_device_bound: "Device bound", vip_device_unbound: "Not bound",
  vip_referral: "Referral code", vip_share: "Share", vip_keys_title: "Your keys", vip_memo: "Memo",
  vip_error_invalid: "Invalid code", vip_error_expired: "Code expired", vip_error_device: "Device blocked",
  vip_device_policy: "Your VIP code is bound to one device. Others cannot log in from a different device. Contact admin to switch.",
  vip_logins: "Logins", vip_keys_copied: "Keys copied", vip_last_login: "Last login", vip_days_left: "Days left",
  engineer_title: "Engineer Menu", engineer_password: "Passphrase", engineer_enter: "Authorize",
  engineer_attempt: "Attempt", engineer_warning: "Next error will lock the system for 30 minutes",
  engineer_lockout: "SYSTEM LOCKED", engineer_lockout_desc: "Too many attempts. Try again in:",
  engineer_tabs_keys: "Keys", engineer_tabs_vip: "VIP", engineer_tabs_stats: "Stats",
  engineer_tabs_github: "GitHub", engineer_tabs_ai: "AI Modules", engineer_tabs_patches: "Patches", engineer_tabs_aidev: "AI Dev",
  keys_add: "Add Key", keys_parse_github: "Parse GitHub", keys_day: "Day",
  keys_label: "Label", keys_value: "Key value", keys_password: "Password (opt.)",
  keys_expires: "Expires", keys_protocol: "Protocol", keys_save: "Save",
  keys_cancel: "Cancel", keys_delete: "Delete", keys_edit: "Edit", keys_empty: "No keys",
  vip_add_user: "Add VIP", vip_nickname: "Name", vip_telegram: "Telegram", vip_code_field: "Code",
  vip_expires: "Expires", vip_unbind: "Unbind device", vip_delete: "Delete", vip_add_key: "Add key", vip_empty: "No VIP users",
  stats_title: "Stats & Security", stats_admin_attempts: "Admin login attempts", stats_vip_logins: "VIP logins", stats_tokens: "Token exhaustions", stats_recent: "Recent events",
  ai_title: "AI Modules", ai_chat_enabled: "AI Chat enabled", ai_provider: "Provider", ai_key: "API Key",
  ai_base_url: "Base URL", ai_model: "Model", ai_system_prompt: "System prompt", ai_temperature: "Temperature",
  ai_save: "Save", ai_test: "Test connection", ai_dev_mode: "AI Dev Mode", ai_time_machine: "AI Time Machine", ai_api_manager: "API Manager",
  patches_title: "AI Dev Patches", patches_empty: "No patches", patches_undo_last: "Undo last", patches_delete_all: "Delete all", patches_applied: "Applied", patches_disabled: "Disabled",
  github_url: "GitHub URL", github_save: "Save", github_parse: "Parse", github_import: "Import",
  github_preview: "Preview", github_select_all: "Select all", github_deselect: "Deselect all",
  announcement_dismiss: "Dismiss", download_sources: "Download sources", restore_prompt: "Restore prompt",
  no_data: "No data", loading: "Loading...", error: "Error",
};

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string }>({
  lang: "ru", setLang: () => {}, t: (k) => k,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem("ingnet_lang") as Lang) || "ru");
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem("ingnet_lang", l); };
  const t = (k: string) => (lang === "ru" ? RU : EN)[k] ?? k;
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() { return useContext(LangContext); }
