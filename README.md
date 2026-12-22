# CRM Management System

- [Қазақша](#қазақша)
- [English](#english)
- [Русский](#русский)

## Қазақша

Клиенттерді, сату мәмілелерін, Kanban-воронканы, қызметкерлер тапсырмаларын және өнімділік аналитикасын басқаруға арналған full-stack CRM жүйесі. CRM пәнінің практикалық тапсырмасы үшін Next.js 16, React 19, TypeScript, Tailwind CSS 4 және Supabase (PostgreSQL + Auth) технологияларымен жасалған.

**Жұмыс істеп тұрған нұсқа:** <https://crm-nurali.vercel.app>

### Мүмкіндіктер

- **Аутентификация және рөлдер:** email/password арқылы тіркелу, кіру, шығу, құпиясөзді қалпына келтіру, `src/proxy.ts` ішінде сессияны жаңарту. Жаңа пайдаланушылар `manager` рөлін алады. Үш рөл бар: `admin`, `manager`, `employee`. Қызметкер тек Kanban-тақтаны (өз мәмілелері, тек оқуға арналған) және өз тапсырмаларын көреді, қалған беттер `/kanban`-ға бағытталады. Клиенттерді, мәмілелерді және тапсырмаларды жою тек әкімшіге қолжетімді; `/admin/users` бетін тек `admin` аша алады.
- **Локализация:** орталықтандырылған сөздіктерден қазақ (`kk`, әдепкі) және орыс (`ru`) тілдері, тақырыптағы және параметрлердегі тіл ауыстырғыш.
- **Клиенттер:** құру, өңдеу, іздеу, түрі бойынша сүзу, байланысты мәмілелер мен өзара әрекеттесу тарихы бар клиент профилі және `deleted_at` арқылы жұмсақ жою.
- **Белсенді мәміле қорғанысы:** `new`, `in_progress` немесе `negotiation` мәмілесі бар кезде клиентті жою серверлік әрекетте де, дерекқор триггерінде де блокталады.
- **Мәмілелер:** құру, өңдеу, жою, күйі/клиенті бойынша сүзу, менеджер тағайындау және күй уақыт белгілерін (`closed_at`) бақылау.
- **Kanban:** `@dnd-kit/core` арқылы сүйреп апару (drag-and-drop) қолданылатын бес күй бағаны, әр карта үшін қолжетімді күй таңдағышы, оптимистік жаңартулар, кері қайтару және қатені көрсету.
- **Тапсырмалар:** құру, өңдеу, жою, күйі/басымдығы/орындаушысы бойынша сүзу, орындалуын ауыстыру және мерзімі өткен тапсырмаларды ерекшелеу.
- **Аналитика:** нақты дерекқор көрсеткіштері, `closed_at` бойынша айлық сатылымдар (Recharts), күйі бойынша мәмілелер және тек әкімшіге арналған менеджерлер өнімділігі кестесі.
- **Әкімшілік:** пайдаланушылар тізімі, рөлдерді өзгерту, тіркелгілерді белсендіру/өшіру, жалпы сомалар және соңғы белсенді әкімшіні алып тастауға қарсы қорғаныс (қосымша + дерекқор триггері).
- **Басқару панелі:** рөл бойынша шектелген жалпы сомалар, соңғы мәмілелер және алдағы тапсырмалар.
- **Параметрлер:** профиль атауы, тұрақты интерфейс тілі және құпиясөзді өзгерту.

8-модульдің қосымша мүмкіндіктері (Excel экспорты, Telegram хабарламалары, қараңғы/ашық тақырып, әрекеттер журналы) әдейі кейінге қалдырылған және іске асырылмаған.

### Технологиялық стек

| Қабат | Таңдау |
|---|---|
| Framework | Next.js 16.5.3 (App Router, Server Components, Server Actions, `proxy.ts`) |
| UI | React 19.3.1, Tailwind CSS 4.3.3, `recharts`, `@dnd-kit/core` |
| Тіл | TypeScript |
| Backend | Next.js Server Actions + Supabase Auth және RLS бар PostgreSQL |
| Клиент SDK | `@supabase/ssr`, `@supabase/supabase-js` |
| Хостинг | Vercel (қосымша) + Supabase (дерекқор/auth) |

Тек `NEXT_PUBLIC_SUPABASE_URL` және `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` қолданылады. `service_role` кілті фронтендке ашылмайды.

### Алдын ала талаптар

- Node.js 20+ және npm
- Supabase жобасы
- (Міндетті емес) Деплой үшін Vercel тіркелгісі

### Жылдам бастау

```bash
npm install
cp .env.example .env.local
# NEXT_PUBLIC_SUPABASE_URL және NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY мәндерін толтырыңыз
npm run dev
```

<http://localhost:3000> мекенжайын ашыңыз.

#### 1. Дерекқор миграциясын қолдану

Supabase Dashboard → **SQL Editor** → **New query** бөлімінде мына файлдың толық мазмұнын қойыңыз:

```text
supabase/migrations/20261221000001_init_schema.sql
supabase/migrations/20261222000001_add_employee_role.sql
```

және **Run** түймесін басыңыз. Миграция enum-дар, бес кесте, индекстер, триггерлер, көмекші функциялар, RLS саясаттары және гранттар жасайды. Оны қайта іске қосу қауіпсіз.

> **Ағымдағы күй:** бастапқы миграция бұлттық Supabase жобасына `njyecmalqoejorzccvxr` қолданылған (5 кесте, RLS қосулы, 18 саясат, 8 триггер). `employee` рөлін тағайындау алдында `20261222000001_add_employee_role.sql` файлын SQL Editor ішінде бір рет қолданыңыз. Vercel өндірістік деплойы GitHub `main` тармағынан жасалады.

#### 2. Алғашқы әкімшіні жасау

Тіркелу әрқашан `manager` профилін жасайды (`handle_new_user` триггері арқылы). Алғашқы әкімшіні жасау үшін:

1. Қосымшада тіркеліңіз немесе Supabase Dashboard → **Authentication** → **Users** бөлімінде расталған пайдаланушы қосыңыз.
2. Осы пайдаланушыны SQL Editor ішінде әкімші етіп көтеріңіз:

```sql
insert into public.profiles (id, email, full_name, role, is_active)
select id, coalesce(email, ''), coalesce(raw_user_meta_data ->> 'full_name', ''), 'admin', true
from auth.users
where email = 'admin@example.com'
on conflict (id) do update
  set role = 'admin',
      is_active = true;
```

Upsert миграция қолданылғанға дейін жасалған auth пайдаланушысы үшін профильді де толтырады.

> Жұмыс жобасында алғашқы әкімші бар: `nuraliazamatuly90@gmail.com` (рөлі `admin`, белсенді).

#### 3. Supabase Auth URL мекенжайларын баптау

Supabase Dashboard → **Authentication** → **URL Configuration** бөлімінде:

- **Site URL:** жергілікті әзірлеу үшін `http://localhost:3000` немесе өндірістік URL мекенжайыңыз.
- **Redirect URLs:** мыналарды қосыңыз:
  - `http://localhost:3000/auth/callback`
  - `https://<your-production-domain>/auth/callback`

Supabase-те email растау әдепкі бойынша қосулы. Пайдаланушыларды email сілтемесі арқылы растаңыз немесе жергілікті сынақ үшін Authentication → Providers → Email бөлімінде **Confirm email** опциясын өшіріңіз.

### Скрипттер

```bash
npm run dev      # әзірлеу серверін іске қосу
npm run lint     # ESLint іске қосу
npm run build    # өндірістік жинақ + TypeScript тексеруі
npm run start    # өндірістік жинақты ұсыну
```

### Жоба құрылымы

```text
src/
  app/
    (auth)/            кіру, тіркелу, құпиясөзді ұмыту, құпиясөзді қалпына келтіру
    auth/callback/     Supabase PKCE callback бағыты
    (app)/             қорғалған CRM беттері + AppShell орналасуы
      dashboard/       шолу көрсеткіштері
      customers/       тізім, мәлімет, құру, өңдеу
      deals/           тізім, құру, өңдеу/жою
      kanban/          сүйреп апару тақтасы
      tasks/           тізім, құру, өңдеу/жою
      analytics/       көрсеткіштер + диаграммалар
      admin/users/     тек әкімшіге арналған пайдаланушыларды басқару
      settings/        профиль, тіл, құпиясөз
    error.tsx          клиенттік қате шекарасы
    not-found.tsx      404 беті
  components/
    ui/                батырмалар, өрістер, формалар, белгілер, карталар, күйлер
    layout/            AppShell, Sidebar, Header, LocaleSwitcher
    customers/ deals/ tasks/ kanban/ analytics/
  lib/
    actions/           серверлік әрекеттер (auth, клиенттер, мәмілелер, тапсырмалар, әкімші, параметрлер)
    supabase/          браузерлік, серверлік, конфиг көмекшілері
    i18n/              локаль көмекшілері + kk/ru сөздіктері
    auth.ts            requireUser / requireAdmin / профиль жүктеу
    format.ts          күн, ақша, мерзімі өткенін анықтау көмекшілері
    types.ts           нысан түрлері, enum-дар, ActionState
    validation.ts      форма валидациясы көмекшілері
  proxy.ts             сессияны жаңарту + бағыт қорғауы (Next.js 16)
supabase/migrations/   бастапқы схема SQL
docs/                  архитектура, дерекқор, деплой, тестілеу, қорғау
```

### Құжаттама

- [Архитектура](docs/ARCHITECTURE.md)
- [Дерекқор және RLS](docs/DATABASE.md)
- [Деплой](docs/DEPLOYMENT.md)
- [Тестілеу және тексеру](docs/TESTING.md)
- [Қорғау жазбалары (RU)](docs/DEFENSE.md)
- [Бастапқы жоспар](docs/ROADMAP.md)

### Тексеру күйі

| Тексеру | Нәтиже |
|---|---|
| `npm run lint` | Өтті |
| `npm run build` | Өтті |
| Өндірістік деплой | <https://crm-nurali.vercel.app> мекенжайында жұмыс істеп тұр (Vercel жобасы `crm-nurali`) |
| Өндірістегі аутентификацияланбаған бағыттардың қайта бағытталуы | Өтті (`/` → `/login`, `/dashboard`, `/analytics`, `/admin/users` → `/login?next=...`) |
| Өндірістік auth беттері (`/login`, `/register`, `/forgot-password`, `/reset-password`) | Өтті (`200`); әдепкі қазақ тілі `lang="kk"` |
| Енгізілген Postgres ішіндегі миграция SQL (триггерлер, қорғаныстар, RLS) | Өтті (33 тексеру) |
| Бұлттық Supabase миграциясы қолданылды | Өтті (5 кесте, барлығында RLS, 18 саясат, 8 триггер сұраумен расталды) |
| Supabase Auth URL мекенжайлары бапталды | Өтті (Site URL + өндіріс, preview wildcard, localhost callback-тер) |
| Бірінші әкімші профилі | Өтті (`nuraliazamatuly90@gmail.com`, белсенді `admin`) |
| Бұлттық дерекқорда аутентификацияланған end-to-end ағын | Күтілуде: тіркелгі иесінің кіруін қолмен тексеру (автоматтандыру құпиясөзді пайдаланбайды) |

Толық мәліметтер мен қолмен E2E тексеру тізімін [docs/TESTING.md](docs/TESTING.md) құжатынан қараңыз.

## English

Full-stack CRM for managing customers, sales deals, a Kanban pipeline, employee tasks, and performance analytics. Built for the CRM practical assignment with Next.js 16, React 19, TypeScript, Tailwind CSS 4, and Supabase (PostgreSQL + Auth).

**Live production:** <https://crm-nurali.vercel.app>

### Features

- **Auth & roles:** email/password sign-up, sign-in, sign-out, password recovery, session refresh in `src/proxy.ts`. New users get the `manager` role. Three roles exist: `admin`, `manager`, `employee`. Employees see only the Kanban board (own deals, read-only) and their own tasks; other pages redirect to `/kanban`. Deleting customers, deals, and tasks is admin-only; only `admin` can open `/admin/users`.
- **Localization:** Kazakh (`kk`, default) and Russian (`ru`) from centralized dictionaries, with a language switcher in the header and in settings.
- **Customers:** create, edit, search, filter by type, customer profile with related deals and interaction history, and soft delete via `deleted_at`.
- **Active-deal guard:** deleting a customer is blocked, both in the server action and by a database trigger, while any `new`, `in_progress`, or `negotiation` deal exists.
- **Deals:** create, edit, delete, filter by status/customer, assign a manager, and track status timestamps (`closed_at`).
- **Kanban:** five status columns with drag-and-drop (`@dnd-kit/core`), an accessible per-card status selector, optimistic updates, rollback, and error display.
- **Tasks:** create, edit, delete, filter by status/priority/assignee, toggle completion, and highlight overdue tasks.
- **Analytics:** real database metrics, sales by month from `closed_at` (Recharts), deals by status, and admin-only manager performance table.
- **Admin:** user list, role changes, activate/deactivate accounts, totals, and guards against removing the last active admin (application + database trigger).
- **Dashboard:** totals, recent deals, and upcoming tasks scoped by role.
- **Settings:** profile name, persistent interface language, and password change.

Optional Module 8 features (Excel export, Telegram notifications, dark/light theme, activity log) are intentionally deferred and not implemented.

### Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.5.3 (App Router, Server Components, Server Actions, `proxy.ts`) |
| UI | React 19.3.1, Tailwind CSS 4.3.3, `recharts`, `@dnd-kit/core` |
| Language | TypeScript |
| Backend | Next.js Server Actions + Supabase Auth and PostgreSQL with RLS |
| Client SDK | `@supabase/ssr`, `@supabase/supabase-js` |
| Hosting | Vercel (app) + Supabase (database/auth) |

Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are used. No `service_role` key is exposed to the frontend.

### Prerequisites

- Node.js 20+ and npm
- A Supabase project
- (Optional) Vercel account for deployment

### Quick start

```bash
npm install
cp .env.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

Open <http://localhost:3000>.

#### 1. Apply the database migration

In Supabase Dashboard → **SQL Editor** → **New query**, paste the full contents of:

```text
supabase/migrations/20261221000001_init_schema.sql
supabase/migrations/20261222000001_add_employee_role.sql
```

and click **Run**. The migration creates enums, five tables, indexes, triggers, helper functions, RLS policies, and grants. It is safe to re-run.

> **Current status:** the initial migration is already applied to the cloud Supabase project `njyecmalqoejorzccvxr` (5 tables, RLS enabled, 18 policies, 8 triggers). Run `20261222000001_add_employee_role.sql` once in the SQL Editor before assigning the `employee` role. Vercel production deploys from GitHub `main`.

#### 2. Create the first administrator

Registration always creates a `manager` profile (via the `handle_new_user` trigger). To create the first admin:

1. Register in the app, or add a confirmed user in Supabase Dashboard → **Authentication** → **Users**.
2. Promote that user in the SQL Editor:

```sql
insert into public.profiles (id, email, full_name, role, is_active)
select id, coalesce(email, ''), coalesce(raw_user_meta_data ->> 'full_name', ''), 'admin', true
from auth.users
where email = 'admin@example.com'
on conflict (id) do update
  set role = 'admin',
      is_active = true;
```

The upsert also backfills a profile for an auth user created before the migration was applied.

> The live project already has its first admin: `nuraliazamatuly90@gmail.com` (role `admin`, active).

#### 3. Configure Supabase Auth URLs

In Supabase Dashboard → **Authentication** → **URL Configuration**:

- **Site URL:** `http://localhost:3000` for local development, or your production URL.
- **Redirect URLs:** add
  - `http://localhost:3000/auth/callback`
  - `https://<your-production-domain>/auth/callback`

Email confirmation is enabled by default in Supabase. Either confirm users through the email link or disable **Confirm email** in Authentication → Providers → Email for local testing.

### Scripts

```bash
npm run dev      # start development server
npm run lint     # run ESLint
npm run build    # production build + TypeScript check
npm run start    # serve the production build
```

### Project structure

```text
src/
  app/
    (auth)/            login, register, forgot-password, reset-password
    auth/callback/     Supabase PKCE callback route
    (app)/             protected CRM pages + AppShell layout
      dashboard/       overview metrics
      customers/       list, detail, create, edit
      deals/           list, create, edit/delete
      kanban/          drag-and-drop board
      tasks/           list, create, edit/delete
      analytics/       metrics + charts
      admin/users/     admin-only user management
      settings/        profile, language, password
    error.tsx          client error boundary
    not-found.tsx      404 page
  components/
    ui/                buttons, inputs, forms, badges, cards, states
    layout/            AppShell, Sidebar, Header, LocaleSwitcher
    customers/ deals/ tasks/ kanban/ analytics/
  lib/
    actions/           server actions (auth, customers, deals, tasks, admin, settings)
    supabase/          browser, server, config helpers
    i18n/              locale helpers + kk/ru dictionaries
    auth.ts            requireUser / requireAdmin / profile loading
    format.ts          date, money, overdue helpers
    types.ts           entity types, enums, ActionState
    validation.ts      form validation helpers
  proxy.ts             session refresh + route protection (Next.js 16)
supabase/migrations/   initial schema SQL
docs/                  architecture, database, deployment, testing, defense
```

### Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Database and RLS](docs/DATABASE.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Testing and verification](docs/TESTING.md)
- [Defense notes (RU)](docs/DEFENSE.md)
- [Original roadmap](docs/ROADMAP.md)

### Verification status

| Check | Result |
|---|---|
| `npm run lint` | Pass |
| `npm run build` | Pass |
| Production deployment | Live at <https://crm-nurali.vercel.app> (Vercel project `crm-nurali`) |
| Unauthenticated production route redirects | Pass (`/` → `/login`, `/dashboard`, `/analytics`, `/admin/users` → `/login?next=...`) |
| Production auth pages (`/login`, `/register`, `/forgot-password`, `/reset-password`) | Pass (`200`); default Kazakh `lang="kk"` |
| Migration SQL in embedded Postgres (triggers, guards, RLS) | Pass (33 checks) |
| Cloud Supabase migration applied | Pass (5 tables, RLS on all, 18 policies, 8 triggers verified by query) |
| Supabase Auth URLs configured | Pass (Site URL + production, preview wildcard, localhost callbacks) |
| First admin profile | Pass (`nuraliazamatuly90@gmail.com`, active `admin`) |
| Authenticated end-to-end flow on cloud DB | Pending account-owner login test (password not used by automation) |

See [docs/TESTING.md](docs/TESTING.md) for details and the manual E2E checklist.

## Русский

Full-stack CRM-система для управления клиентами, сделками, Kanban-воронкой, задачами сотрудников и аналитикой эффективности. Создана для практического задания по CRM с использованием Next.js 16, React 19, TypeScript, Tailwind CSS 4 и Supabase (PostgreSQL + Auth).

**Рабочая версия:** <https://crm-nurali.vercel.app>

### Возможности

- **Аутентификация и роли:** регистрация, вход, выход и восстановление пароля по email/паролю, обновление сессии в `src/proxy.ts`. Новые пользователи получают роль `manager`. Есть три роли: `admin`, `manager`, `employee`. Сотрудник видит только Kanban-доску (свои сделки, только чтение) и свои задачи, остальные страницы перенаправляют на `/kanban`. Удалять клиентов, сделки и задачи может только администратор; открыть `/admin/users` может только `admin`.
- **Локализация:** казахский (`kk`, по умолчанию) и русский (`ru`) из централизованных словарей, переключатель языка в шапке и в настройках.
- **Клиенты:** создание, редактирование, поиск, фильтрация по типу, профиль клиента со связанными сделками и историей взаимодействий, мягкое удаление через `deleted_at`.
- **Защита от удаления при активных сделках:** удаление клиента блокируется и в серверном действии, и триггером базы данных, пока существует сделка в статусе `new`, `in_progress` или `negotiation`.
- **Сделки:** создание, редактирование, удаление, фильтрация по статусу/клиенту, назначение менеджера и отслеживание временных меток статуса (`closed_at`).
- **Kanban:** пять колонок статусов с перетаскиванием (`@dnd-kit/core`), доступный переключатель статуса на каждой карточке, оптимистичные обновления, откат при ошибке и отображение ошибок.
- **Задачи:** создание, редактирование, удаление, фильтрация по статусу/приоритету/исполнителю, переключение выполнения и подсветка просроченных задач.
- **Аналитика:** реальные метрики базы данных, продажи по месяцам на основе `closed_at` (Recharts), сделки по статусам и таблица эффективности менеджеров только для администратора.
- **Администрирование:** список пользователей, изменение ролей, активация/деактивация аккаунтов, общие суммы и защита от удаления последнего активного администратора (приложение + триггер базы данных).
- **Панель управления:** общие показатели, последние сделки и ближайшие задачи с учётом роли.
- **Настройки:** имя профиля, постоянный язык интерфейса и смена пароля.

Дополнительные возможности модуля 8 (экспорт в Excel, уведомления Telegram, тёмная/светлая тема, журнал активности) намеренно отложены и не реализованы.

### Технологический стек

| Слой | Выбор |
|---|---|
| Framework | Next.js 16.5.3 (App Router, Server Components, Server Actions, `proxy.ts`) |
| UI | React 19.3.1, Tailwind CSS 4.3.3, `recharts`, `@dnd-kit/core` |
| Язык | TypeScript |
| Backend | Next.js Server Actions + Supabase Auth и PostgreSQL с RLS |
| Клиентский SDK | `@supabase/ssr`, `@supabase/supabase-js` |
| Хостинг | Vercel (приложение) + Supabase (база данных/auth) |

Используются только `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Ключ `service_role` не передаётся во фронтенд.

### Предварительные требования

- Node.js 20+ и npm
- Проект Supabase
- (Необязательно) Аккаунт Vercel для деплоя

### Быстрый старт

```bash
npm install
cp .env.example .env.local
# укажите NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

Откройте <http://localhost:3000>.

#### 1. Примените миграцию базы данных

В Supabase Dashboard → **SQL Editor** → **New query** вставьте полное содержимое файла:

```text
supabase/migrations/20261221000001_init_schema.sql
supabase/migrations/20261222000001_add_employee_role.sql
```

и нажмите **Run**. Миграция создаёт enum-типы, пять таблиц, индексы, триггеры, вспомогательные функции, политики RLS и права доступа. Её безопасно запускать повторно.

> **Текущий статус:** начальная миграция уже применена к облачному проекту Supabase `njyecmalqoejorzccvxr` (5 таблиц, RLS включён, 18 политик, 8 триггеров). Перед назначением роли `employee` один раз выполните `20261222000001_add_employee_role.sql` в SQL Editor. Production-деплой Vercel выполняется из ветки GitHub `main`.

#### 2. Создайте первого администратора

Регистрация всегда создаёт профиль с ролью `manager` (через триггер `handle_new_user`). Чтобы создать первого администратора:

1. Зарегистрируйтесь в приложении или добавьте подтверждённого пользователя в Supabase Dashboard → **Authentication** → **Users**.
2. Повысьте этого пользователя в SQL Editor:

```sql
insert into public.profiles (id, email, full_name, role, is_active)
select id, coalesce(email, ''), coalesce(raw_user_meta_data ->> 'full_name', ''), 'admin', true
from auth.users
where email = 'admin@example.com'
on conflict (id) do update
  set role = 'admin',
      is_active = true;
```

Upsert также создаёт недостающий профиль для auth-пользователя, заведённого до применения миграции.

> В рабочем проекте уже есть первый администратор: `nuraliazamatuly90@gmail.com` (роль `admin`, активен).

#### 3. Настройте URL-адреса Supabase Auth

В Supabase Dashboard → **Authentication** → **URL Configuration**:

- **Site URL:** `http://localhost:3000` для локальной разработки или ваш production URL.
- **Redirect URLs:** добавьте
  - `http://localhost:3000/auth/callback`
  - `https://<your-production-domain>/auth/callback`

Подтверждение email в Supabase включено по умолчанию. Подтвердите пользователей по ссылке из письма или отключите **Confirm email** в Authentication → Providers → Email для локального тестирования.

### Скрипты

```bash
npm run dev      # запуск сервера разработки
npm run lint     # запуск ESLint
npm run build    # production-сборка + проверка TypeScript
npm run start    # запуск production-сборки
```

### Структура проекта

```text
src/
  app/
    (auth)/            вход, регистрация, восстановление пароля
    auth/callback/     callback-маршрут Supabase PKCE
    (app)/             защищённые страницы CRM + макет AppShell
      dashboard/       обзорные метрики
      customers/       список, карточка, создание, редактирование
      deals/           список, создание, редактирование/удаление
      kanban/          доска с перетаскиванием
      tasks/           список, создание, редактирование/удаление
      analytics/       метрики + графики
      admin/users/     управление пользователями только для администратора
      settings/        профиль, язык, пароль
    error.tsx          клиентская граница ошибок
    not-found.tsx      страница 404
  components/
    ui/                кнопки, поля, формы, бейджи, карточки, состояния
    layout/            AppShell, Sidebar, Header, LocaleSwitcher
    customers/ deals/ tasks/ kanban/ analytics/
  lib/
    actions/           серверные действия (auth, клиенты, сделки, задачи, админка, настройки)
    supabase/          браузерные, серверные и конфигурационные хелперы
    i18n/              хелперы локали + словари kk/ru
    auth.ts            requireUser / requireAdmin / загрузка профиля
    format.ts          хелперы дат, денег и проверки просрочки
    types.ts           типы сущностей, enum-ы, ActionState
    validation.ts      хелперы валидации форм
  proxy.ts             обновление сессии + защита маршрутов (Next.js 16)
supabase/migrations/   SQL начальной схемы
docs/                  архитектура, база данных, деплой, тестирование, защита
```

### Документация

- [Архитектура](docs/ARCHITECTURE.md)
- [База данных и RLS](docs/DATABASE.md)
- [Деплой](docs/DEPLOYMENT.md)
- [Тестирование и проверка](docs/TESTING.md)
- [Заметки для защиты (RU)](docs/DEFENSE.md)
- [Исходная дорожная карта](docs/ROADMAP.md)

### Статус проверки

| Проверка | Результат |
|---|---|
| `npm run lint` | Пройдено |
| `npm run build` | Пройдено |
| Production-деплой | Работает на <https://crm-nurali.vercel.app> (проект Vercel `crm-nurali`) |
| Редиректы неаутентифицированных маршрутов в production | Пройдено (`/` → `/login`, `/dashboard`, `/analytics`, `/admin/users` → `/login?next=...`) |
| Production-страницы auth (`/login`, `/register`, `/forgot-password`, `/reset-password`) | Пройдено (`200`); казахский по умолчанию `lang="kk"` |
| SQL миграции во встроенном Postgres (триггеры, защиты, RLS) | Пройдено (33 проверки) |
| Облачная миграция Supabase применена | Пройдено (5 таблиц, RLS во всех, 18 политик, 8 триггеров подтверждены запросом) |
| URL-адреса Supabase Auth настроены | Пройдено (Site URL + production, preview wildcard, localhost callbacks) |
| Профиль первого администратора | Пройдено (`nuraliazamatuly90@gmail.com`, активный `admin`) |
| Аутентифицированный end-to-end сценарий на облачной БД | Ожидает ручной проверки входа владельцем аккаунта (автоматизация не использует пароль) |

Подробности и ручной чек-лист E2E смотрите в [docs/TESTING.md](docs/TESTING.md).
