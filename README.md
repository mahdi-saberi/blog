# وبلاگ مهدی صابری

وبلاگ فارسی درباره مهندسی نرم‌افزار، رهبری فنی و فناوری بیمه.

- [وبلاگ](https://mahdi-saberi.github.io/blog/)
- [تنظیمات GitHub Pages](https://github.com/mahdi-saberi/blog/settings/pages)

## اجرای محلی

برای اجرای محلی به Node.js نسخه ۲۰ یا بالاتر و Python 3 نیاز دارید.

```sh
npm ci
npm run build
npm run dev
```

پیش‌نمایش محلی در [localhost:4173](http://localhost:4173/) در دسترس است.

## انتشار نوشته

۱. متن فارسی را در یک فایل Markdown در پوشه `articles/` بنویسید. عنوان اصلی صفحه از اطلاعات نوشته می‌آید. بخش‌های داخل نوشته را با `##` شروع کنید.

۲. در `articles/index.json` عنوان، چکیده، تاریخ میلادی به‌صورت `YYYY-MM-DD` و شناسه موضوع را ثبت کنید. مقدار `slug` با نام فایل Markdown یکسان است.

۳. `npm run build` را اجرا کنید و فایل‌های منبع و خروجی `docs/` را با هم روی `main` ثبت کنید. تاریخ شمسی، زمان مطالعه، فهرست جست‌وجو، RSS و نقشه سایت در زمان ساخت به‌روزرسانی می‌شوند.

GitHub Pages از مسیر **Settings → Pages → Deploy from a branch → main → /docs** فایل‌های آماده را منتشر می‌کند. فایل‌های ظاهری در `docs/assets/` و قالب مشترک در `scripts/layout.mjs` قرار دارند.

قلم Vazirmatn با مجوز SIL Open Font License در پروژه قرار دارد. تصویر پلکان برای این وبلاگ تولید شده است.
