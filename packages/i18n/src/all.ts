// 需要同步翻译的进程（Server、MCP）启动时注册全部字典；Web 改用 ./load 按需加载。
import { registerLocale, type Locale } from "./index.ts";
import zhTw from "./locales/zhTw.json";
import en from "./locales/en.json";
import ja from "./locales/ja.json";
import ru from "./locales/ru.json";
import vi from "./locales/vi.json";
import th from "./locales/th.json";
import ko from "./locales/ko.json";
import hi from "./locales/hi.json";
import id from "./locales/id.json";
import ms from "./locales/ms.json";
import fil from "./locales/fil.json";
import bn from "./locales/bn.json";
import ur from "./locales/ur.json";
import ta from "./locales/ta.json";
import te from "./locales/te.json";
import mr from "./locales/mr.json";
import pa from "./locales/pa.json";
import ar from "./locales/ar.json";
import fa from "./locales/fa.json";
import tr from "./locales/tr.json";

const catalogs = { "zh-TW": zhTw, en, ja, ru, vi, th, ko, hi, id, ms, fil, bn, ur, ta, te, mr, pa, ar, fa, tr };
for (const [locale, messages] of Object.entries(catalogs)) registerLocale(locale as Locale, messages);