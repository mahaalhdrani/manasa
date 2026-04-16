# Crafts Platform

منصة Laravel + Inertia + React لإدارة منصة حرفيين (مستخدمين، أدوار وصلاحيات، ملف مهني، وترقية حساب إلى صاحب متجر).

## جدول المحتويات
- [1) نظرة عامة](#1-نظرة-عامة)
- [2) المكدس التقني](#2-المكدس-التقني)
- [3) متطلبات التشغيل](#3-متطلبات-التشغيل)
- [4) إعداد المشروع محلياً](#4-إعداد-المشروع-محلياً)
- [5) أوامر التشغيل اليومية](#5-أوامر-التشغيل-اليومية)
- [6) متغيرات البيئة](#6-متغيرات-البيئة)
- [7) قاعدة البيانات والـ Seeders](#7-قاعدة-البيانات-وال-seeders)
- [8) التدفق الوظيفي الأساسي](#8-التدفق-الوظيفي-الأساسي)
- [9) الهيكلية المعمارية للملفات](#9-الهيكلية-المعمارية-للملفات)
- [10) خرائط المسارات (Routes)](#10-خرائط-المسارات-routes)
- [11) الاختبارات وجودة الكود](#11-الاختبارات-وجودة-الكود)
- [12) ملاحظات مهمة واستكشاف الأخطاء](#12-ملاحظات-مهمة-واستكشاف-الأخطاء)

## 1) نظرة عامة
المشروع مبني كنظام أحادي الصفحة (SPA) باستخدام Inertia.js:
- الـ Backend: Laravel 13 (PHP 8.3)
- الـ Frontend: React + TypeScript + Vite + Tailwind CSS v4
- الصلاحيات: Spatie Permission
- التوجيه في الواجهة: Ziggy

أهم الميزات الحالية:
- تسجيل/دخول/خروج المستخدم
- إنشاء ملف Profile تلقائياً عند التسجيل
- إسناد دور `customer` تلقائياً عند التسجيل
- ملف شخصي مهني قابل للتحديث
- طلب ترقية الحساب إلى صاحب متجر مع حالات مراجعة
- فصل مسارات الإدارة والحرفي بناءً على الدور
- دعم اللغة العربية كلغة افتراضية (RTL) مع تبديل اللغة

## 2) المكدس التقني
### Backend
- PHP `^8.3`
- Laravel Framework `^13.0`
- Inertia Laravel `^3.0`
- Spatie Laravel Permission `^7.3`
- Ziggy (PHP package) `^2.6`

### Frontend
- React `^19`
- TypeScript `^5.7`
- Vite `^7`
- Tailwind CSS `^4`
- Inertia React `^2.1`
- ziggy-js `^2.6`

### أدوات التطوير
- PHPUnit `^12`
- Laravel Pint
- ESLint + Prettier
- Laravel Boost / Pail (dev)

## 3) متطلبات التشغيل
- PHP 8.3+
- Composer 2+
- Node.js 20+ (يفضل 22 LTS)
- npm 10+
- قاعدة بيانات (الافتراضي في `.env.example` هو SQLite)

## 4) إعداد المشروع محلياً
### الطريقة السريعة
```bash
composer run setup
```

هذا السكربت يقوم بـ:
- `composer install`
- إنشاء `.env` إن لم يوجد
- `php artisan key:generate`
- `php artisan migrate --force`
- `npm install --ignore-scripts`
- `npm run build`

### الطريقة اليدوية
```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm install
```

ثم شغّل بيئة التطوير:
```bash
composer run dev
```

> `composer run dev` يشغّل 3 عمليات معاً: Laravel server + queue listener + Vite.

## 5) أوامر التشغيل اليومية
### تطوير
```bash
composer run dev
```

### تشغيل سيرفر فقط
```bash
php artisan serve
```

### تشغيل Vite فقط
```bash
npm run dev
```

### Build إنتاجي
```bash
npm run build
```

### Build مع SSR
```bash
npm run build:ssr
```

## 6) متغيرات البيئة
أهم المتغيرات في `.env`:

- `APP_NAME`
- `APP_ENV`
- `APP_DEBUG`
- `APP_URL`

- `APP_LOCALE=ar`
- `APP_FALLBACK_LOCALE=ar`

- `DB_CONNECTION` (افتراضياً sqlite)
- `DB_DATABASE`
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD` (عند استخدام MySQL)

- `SESSION_DRIVER=database`
- `QUEUE_CONNECTION=database`
- `CACHE_STORE=database`

- `VITE_APP_NAME`

## 7) قاعدة البيانات والـ Seeders
### الجداول الأساسية
- `users`
- `profiles`
- `roles`
- `permissions`
- `model_has_roles`
- `model_has_permissions`
- `role_has_permissions`
- `verification_requests`

بالإضافة إلى جداول Laravel الافتراضية مثل `jobs`, `cache`, `sessions`.

### العلاقات الأساسية
- User hasOne Profile
- User hasMany VerificationRequest
- User uses HasRoles (Spatie)

### الـ Seeders
- `DatabaseSeeder`: ينشئ مستخدم Admin ومستخدم Customer افتراضيين
- `RoleSeeder`: يزرع الأدوار المعرفة في `App\Enums\UserRole`

بيانات افتراضية بعد `--seed`:
- `admin@crafts.test` / `password`
- `test@example.com` / `password`

> مخطط البيانات التفصيلي موجود في: `database/doc/erd.md`.

## 8) التدفق الوظيفي الأساسي
### التسجيل
1. المستخدم يسجل عبر `/register`
2. يتم إنشاء سجل في `users`
3. يتم إنشاء `profile` تلقائي للمستخدم
4. يتم إسناد دور `customer`
5. يتم التحويل مباشرة إلى `/profile`

### تسجيل الدخول
- يتم التحقق من `email + password + is_active=true`
- عند النجاح: Regenerate session ثم redirect إلى `dashboard`

### Dashboard role-based redirect
- `admin` -> `/admin/users`
- `craftsman` -> `/craftsman/dashboard`
- غير ذلك -> صفحة `dashboard`

### الترقية إلى صاحب متجر
- من `/profile` يمكن إرسال طلب ترقية
- النظام يتحقق من اكتمال البيانات المهنية المطلوبة
- ينشئ `verification_requests` بحالة `pending`
- إذا كان هناك طلب pending سابق، يمنع إنشاء طلب جديد

## 9) الهيكلية المعمارية للملفات
## 9.1) Backend (Laravel)
```text
app/
  Enums/
    UserRole.php
    VerificationStatus.php

  Http/
    Controllers/
      Admin/
      Auth/
      Craftsman/
      Front/
      Settings/
    Middleware/
      SetLocale.php
      HandleInertiaRequests.php
      EnsureUserHasRole.php
    Requests/
      Auth/
      Settings/

  Models/
    User.php
    Profile.php
    Role.php
    Permission.php
    VerificationRequest.php

bootstrap/
  app.php

config/
  app.php
  permission.php

routes/
  web.php
  auth.php
  admin.php
  craftsman.php
  settings.php
```

### مسؤوليات الطبقات
- **Controllers**: orchestration (استقبال الطلب، استدعاء المنطق، إعادة Inertia Response)
- **Requests**: Validation + Authorization للمدخلات
- **Models**: العلاقات والمنطق المرتبط بالكيانات
- **Middleware**:
  - `SetLocale`: ضبط اللغة من الجلسة
  - `HandleInertiaRequests`: مشاركة props عامة للواجهة
  - aliases لصلاحيات Spatie (`role`, `permission`, `role_or_permission`)

## 9.2) Frontend (Inertia + React)
```text
resources/
  js/
    app.tsx                # Client bootstrap
    ssr.tsx                # SSR bootstrap

    pages/
      index.tsx
      dashboard.tsx
      auth/
      admin/
      craftsman/
      front/
      Profile/
      settings/

    layouts/
      app-layout.tsx
      app/
      auth/
      settings/

    components/
      ui/
      ...

    routes/
      index.ts
      profile.ts
      password.ts
      two-factor.ts
      appearance.ts

    hooks/
    types/

  views/
    app.blade.php          # Blade shell with @routes, @inertiaHead, @inertia
```

### كيف يتم ربط الصفحة من Laravel إلى React
- في Controller: `Inertia::render('Profile/index', [...props])`
- Inertia تقوم بتحميل: `resources/js/pages/Profile/index.tsx`
- `resources/js/app.tsx` يحل اسم الصفحة ديناميكياً عبر `import.meta.glob`

## 9.3) Database layer
```text
database/
  migrations/
  seeders/
  factories/
  doc/erd.md
```

## 9.4) اختبارات المشروع
```text
tests/
  Feature/
    Auth/
    Admin/
    ProfileSettingsTest.php
    LocaleSwitchTest.php
  Unit/
```

## 10) خرائط المسارات (Routes)
### `routes/web.php`
- الصفحة الرئيسية `/`
- تغيير اللغة `/lang/{locale}`
- `/craftsmen`
- `/dashboard` (بتحويل حسب الدور)
- تحميل ملفات routes الأخرى

### `routes/auth.php`
- `GET /register`, `POST /register`
- `GET /login`, `POST /login`
- `POST /logout`

### `routes/admin.php`
- Prefix: `/admin`
- Middleware: `auth` + `role:admin`
- حالياً: `/admin/users`

### `routes/craftsman.php`
- Prefix: `/craftsman`
- Middleware: `auth` + `role:craftsman`
- حالياً: `/craftsman/dashboard`

### `routes/settings.php`
- المسار الأساسي للملف: `/profile`
- تحديث الملف: `PATCH /profile`
- طلب الترقية: `POST /profile/upgrade-account`
- مسارات توافقية legacy: `/settings/profile*`
- صفحات إعدادات أخرى: password, two-factor, appearance

## 11) الاختبارات وجودة الكود
### تشغيل الاختبارات
```bash
php artisan test --compact
```

### تشغيل اختبار محدد
```bash
php artisan test --compact tests/Feature/ProfileSettingsTest.php
```

### تنسيق PHP
```bash
vendor/bin/pint --format agent
```

### فحص Frontend
```bash
npm run lint
npm run format:check
npm run types
```

## 12) ملاحظات مهمة واستكشاف الأخطاء
### 1) تغييرات الواجهة لا تظهر
شغّل أحد الأوامر:
```bash
npm run dev
# أو
npm run build
# أو
composer run dev
```

### 2) خطأ Vite manifest
إذا ظهر خطأ من نوع:
`Unable to locate file in Vite manifest`
فهذا غالباً بسبب عدم بناء الأصول. نفّذ:
```bash
npm run build
```

### 3) ملاحظة بخصوص TypeScript حالياً
قد يفشل `npm run types` بسبب أخطاء موجودة في صفحات Front غير مرتبطة بالنواة (مثل صفحات craftsmen وبعض Tabs). هذا لا يمنع تشغيل أجزاء Auth/Profile الأساسية، لكنه يحتاج تنظيفاً لاحقاً.

### 4) الصحة (Health Check)
Laravel health endpoint متوفر على:
- `/up`

---

## ملاحظات ختامية
- اللغة الافتراضية للمشروع: العربية
- اتجاه الواجهة: RTL عند `locale=ar`
- المشروع جاهز للتوسع عبر طبقات `Services/Repositories` الموجودة حالياً كمجلدات بنيوية
- أي إضافة Domain جديدة يفضل فصلها بنفس النمط الحالي: Routes -> Request -> Controller -> Model -> Inertia Page
