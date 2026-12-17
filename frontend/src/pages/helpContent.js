// Тексты страницы помощи на трёх языках
const content = {
    az: {
        nav: { how: 'Necə işləyir', video: 'Video', install: 'Quraşdırma', faq: 'Suallar', costs: 'Xərclər', contact: 'Əlaqə' },
        login: 'Daxil ol',
        cabinet: 'Kabinetə keç',
        heroTitle: 'Yardım mərkəzi',
        heroText: 'CareerPath AI necə işləyir, onu telefona necə quraşdırmaq olar və problem yaranarsa nə etməli — hamısı bir yerdə.',

        howTitle: 'Necə işləyir',
        howLead: 'Altı addımda CV-dən ilk təcrübə proqramına qədər.',
        steps: [
            { title: 'Qeydiyyatdan keç', text: 'E-poçt və şifrə ilə hesab yarat. Bu, bir dəqiqədən az çəkir.' },
            { title: 'CV-ni yüklə', text: '«Profilim» bölməsində PDF CV-ni yüklə. AI bacarıqlarını, təcrübəni və CV-nin keyfiyyətini təhlil edir.' },
            { title: 'Hədəf peşəni seç', text: 'AI-ın təklif etdiyi peşələrdən birini seç və ya istənilən peşəni yaz. Platforma çatışmayan bacarıqları göstərir.' },
            { title: 'Öyrənmə planı al', text: '«Təhsil» bölməsində hər çatışmayan bacarıq üçün pulsuz və ödənişli kurslar və planın ümumi dəyəri AZN ilə.' },
            { title: 'Təcrübə qazan', text: '«Təcrübə mərkəzi»ndə sənə uyğun təcrübə proqramları, layihələr və könüllülük imkanları — uyğunluq faizi ilə.' },
            { title: 'Müsahibəyə hazırlaş və portfolio qur', text: 'AI müsahibə sualları verir, cavablarını qiymətləndirir və portfolio üçün peşənə uyğun real layihələr təklif edir.' }
        ],

        videoTitle: 'Video təlimat',
        videoLead: 'Qısa videoda platformanın bütün imkanlarını addım-addım göstəririk.',
        videoSoon: 'Video tezliklə əlavə olunacaq',

        installTitle: 'Proqram kimi quraşdır',
        installLead: 'CareerPath AI-ı telefonuna və ya kompüterinə tətbiq kimi əlavə et: ayrıca ikon, tam ekran, brauzer paneli olmadan. App Store və ya Play Market lazım deyil.',
        platforms: {
            iphone: { name: 'iPhone / iPad', steps: ['Saytı Safari-də aç.', 'Aşağıda «Paylaş» düyməsinə (yuxarı ox olan kvadrat) toxun.', '«Ana ekrana əlavə et» (Add to Home Screen) seç.', '«Əlavə et» bas — CareerPath AI ikonu ana ekranda görünəcək.'] },
            android: { name: 'Android', steps: ['Saytı Chrome-da aç.', 'Yuxarı sağda ⋮ menyusuna toxun.', '«Tətbiqi quraşdır» və ya «Ana ekrana əlavə et» seç.', '«Quraşdır» düyməsi ilə təsdiqlə.'] },
            mac: { name: 'Mac', steps: ['Chrome-da: ünvan sətrinin sağındakı quraşdırma ikonuna bas və «Quraşdır» seç.', 'Safari-də: File menyusu → «Add to Dock».', 'CareerPath AI Dock-da və Proqramlar qovluğunda görünəcək.'] },
            windows: { name: 'Windows', steps: ['Saytı Chrome və ya Edge-də aç.', 'Ünvan sətrinin sağındakı quraşdırma ikonuna bas.', '«Quraşdır» seç — CareerPath AI «Başlat» menyusunda görünəcək.'] }
        },

        faqTitle: 'Suallar və problemlər',
        faqLead: 'Ən çox rast gəlinən suallar. Cavab tapmasan, aşağıda bizə yaz.',
        faq: [
            { q: 'Sayt ilk dəfə niyə yavaş açılır?', a: 'Server pulsuz planda işləyir və 15 dəqiqə istifadə olunmayanda «yuxuya gedir». İlk sorğu onu oyadır — bu bir dəqiqəyə qədər çəkə bilər. Sonra hər şey sürətli işləyir.' },
            { q: '«AI xidməti müvəqqəti əlçatan deyil» yazılır. Nə etməli?', a: 'AI eyni anda çox sorğu aldıqda qısa müddətə məşğul ola bilər. Bir dəqiqə gözlə və yenidən cəhd et. Problem davam edərsə, bizə yaz.' },
            { q: 'CV-m yüklənmir və ya oxunmur', a: 'Yalnız mətnli PDF (5 MB-a qədər) qəbul olunur. Skan edilmiş sənəd və ya foto işləmir. CV-ni Word və ya Google Docs-da «PDF kimi saxla» ilə yenidən yarat.' },
            { q: 'Səslə cavab işləmir', a: 'Səsli cavab Google Chrome və Safari-də işləyir. Brauzer mikrofon icazəsi istədikdə «İcazə ver» seç. Mac-da: Sistem Ayarları → Məxfilik və təhlükəsizlik → Mikrofon.' },
            { q: 'CV təhlili başqa dildədir', a: 'Yuxarıda dili dəyiş — təhlil avtomatik olaraq seçilmiş dildə yenidən hazırlanacaq.' },
            { q: 'Şifrəmi unutmuşam', a: 'Şifrə bərpası tezliklə əlavə olunacaq. Hələlik bizə e-poçt göndər — hesabını bərpa etməyə kömək edəcəyik.' },
            { q: 'Məlumatlarım təhlükəsizdirmi?', a: 'CV AI-a göndərilməzdən əvvəl telefon nömrəsi və e-poçt avtomatik silinir. Şifrələr şifrələnmiş şəkildə saxlanılır. Məlumatların üçüncü tərəflərə satılmır və ötürülmür.' },
            { q: 'Platforma pulludur?', a: 'Xeyr, CareerPath AI pulsuzdur. Ödənişli kurs və ya sertifikat seçsən, onun haqqını birbaşa kursun öz saytında ödəyirsən.' }
        ],

        costsTitle: 'Xərclərin şəffaflığı',
        costsLead: 'Platformanın neçəyə başa gəldiyini və sənin üçün neçəyə başa gələcəyini açıq göstəririk. Məbləğlər 1 USD = 1,70 AZN məzənnəsi ilə hesablanıb, «≈» təxmini dəyər deməkdir.',
        costHeaders: ['', 'İndi', '1 000 aktiv istifadəçi', '10 000 aktiv istifadəçi'],
        costRows: [
            ['Server (Render)', '0 AZN', '11,90 AZN', '85 AZN'],
            ['Verilənlər bazası (Neon)', '0 AZN', '≈ 25,50 AZN', '≈ 68 AZN'],
            ['Sayt (Netlify)', '0 AZN', '0 AZN', '15,30 AZN'],
            ['Süni intellekt (Gemini)', '0 AZN', '≈ 98,60 AZN', '≈ 986 AZN']
        ],
        costTotal: ['Ayda cəmi', '0 AZN', '≈ 136 AZN', '≈ 1 155 AZN'],
        costPerUser: ['Bir istifadəçiyə', '0 AZN', '≈ 0,14 AZN', '≈ 0,12 AZN'],
        costNote: 'Hazırda bütün xidmətlər pulsuz planlarda işləyir. Bir aktiv istifadəçinin AI xərci ayda təxminən 0,10 AZN-dir: CV təhlili, 2 müsahibə məşqi və 2 portfolio seçimi.',
        userCostTitle: 'Sənin üçün',
        userCosts: [
            { title: 'Platformadan istifadə', value: '0 AZN', text: 'Bütün funksiyalar pulsuzdur.' },
            { title: 'Pulsuz öyrənmə yolu', value: '0 AZN', text: 'Yalnız pulsuz kurslar: freeCodeCamp, Microsoft Learn və başqaları.' },
            { title: 'Sertifikatlarla yol', value: 'Seçimindən asılı', text: 'Platforma hər kursun qiymətini AZN ilə göstərir və ümumi məbləği özü hesablayır.' }
        ],

        contactTitle: 'Kömək və şikayətlər',
        contactLead: 'Problem, sual və ya təklifin var? Bizə yaz — adətən 24 saat ərzində cavab veririk.',
        phone: 'Telefon',
        whatsapp: 'WhatsApp',
        whatsappText: 'Mesaj yaz',
        email: 'E-poçt: şikayət və təkliflər',
        emailSubject: 'CareerPath AI — şikayət / təklif',
        support: 'Texniki dəstək: Jalə Həsənli, developer',
        footer: '© 2026 CareerPath AI · «Süni intellekt və işin gələcəyi» ideatonu'
    },

    en: {
        nav: { how: 'How it works', video: 'Video', install: 'Install', faq: 'FAQ', costs: 'Costs', contact: 'Contact' },
        login: 'Sign in',
        cabinet: 'Go to dashboard',
        heroTitle: 'Help Center',
        heroText: 'How CareerPath AI works, how to install it on your phone and what to do if something goes wrong — all in one place.',

        howTitle: 'How it works',
        howLead: 'Six steps from your CV to your first internship.',
        steps: [
            { title: 'Create an account', text: 'Sign up with your email and a password. It takes less than a minute.' },
            { title: 'Upload your CV', text: 'In “My Profile”, upload your CV as a PDF. AI analyses your skills, experience and CV quality.' },
            { title: 'Choose a target profession', text: 'Pick one of the professions AI suggests or type any profession. The platform shows the skills you are missing.' },
            { title: 'Get a learning plan', text: 'In “Learning”, see free and paid courses for every missing skill and the total cost of your plan in AZN.' },
            { title: 'Gain experience', text: 'In “Experience Hub”, find internships, projects and volunteering that match you, with a match percentage.' },
            { title: 'Prepare for interviews and build a portfolio', text: 'AI asks interview questions, scores your answers and suggests real portfolio projects for your profession.' }
        ],

        videoTitle: 'Video guide',
        videoLead: 'A short video showing every feature of the platform step by step.',
        videoSoon: 'The video is coming soon',

        installTitle: 'Install as an app',
        installLead: 'Add CareerPath AI to your phone or computer like an app: its own icon, full screen, no browser bars. No App Store or Play Market needed.',
        platforms: {
            iphone: { name: 'iPhone / iPad', steps: ['Open the site in Safari.', 'Tap the Share button (a square with an arrow) at the bottom.', 'Choose “Add to Home Screen”.', 'Tap “Add” — the CareerPath AI icon appears on your home screen.'] },
            android: { name: 'Android', steps: ['Open the site in Chrome.', 'Tap the ⋮ menu at the top right.', 'Choose “Install app” or “Add to Home screen”.', 'Confirm with “Install”.'] },
            mac: { name: 'Mac', steps: ['In Chrome: click the install icon on the right of the address bar, then “Install”.', 'In Safari: File menu → “Add to Dock”.', 'CareerPath AI appears in the Dock and in Applications.'] },
            windows: { name: 'Windows', steps: ['Open the site in Chrome or Edge.', 'Click the install icon on the right of the address bar.', 'Choose “Install” — CareerPath AI appears in the Start menu.'] }
        },

        faqTitle: 'Questions and problems',
        faqLead: 'The most common questions. Can’t find an answer? Write to us below.',
        faq: [
            { q: 'Why is the site slow the first time?', a: 'The server runs on a free plan and “sleeps” after 15 minutes without visitors. The first request wakes it up, which can take up to a minute. After that everything is fast.' },
            { q: 'It says “The AI service is temporarily unavailable”. What should I do?', a: 'When AI gets many requests at once it may be busy for a short time. Wait a minute and try again. If the problem continues, write to us.' },
            { q: 'My CV does not upload or cannot be read', a: 'Only text PDFs up to 5 MB are accepted. Scans and photos do not work. Re-create your CV in Word or Google Docs using “Save as PDF”.' },
            { q: 'The voice answer does not work', a: 'Voice answers work in Google Chrome and Safari. When the browser asks for microphone access, choose “Allow”. On a Mac: System Settings → Privacy & Security → Microphone.' },
            { q: 'My CV analysis is in another language', a: 'Switch the language at the top — the analysis is regenerated in the selected language automatically.' },
            { q: 'I forgot my password', a: 'Password recovery is coming soon. For now, email us and we will help you restore your account.' },
            { q: 'Is my data safe?', a: 'Your phone number and email are removed from your CV before it is sent to AI. Passwords are stored hashed. Your data is never sold or shared with third parties.' },
            { q: 'Is the platform paid?', a: 'No, CareerPath AI is free. If you choose a paid course or certificate, you pay for it directly on the course provider’s website.' }
        ],

        costsTitle: 'Cost transparency',
        costsLead: 'We openly show what the platform costs to run and what it costs you. Amounts use 1 USD = 1.70 AZN; “≈” means an estimate.',
        costHeaders: ['', 'Now', '1,000 active users', '10,000 active users'],
        costRows: [
            ['Server (Render)', '0 AZN', '11.90 AZN', '85 AZN'],
            ['Database (Neon)', '0 AZN', '≈ 25.50 AZN', '≈ 68 AZN'],
            ['Website (Netlify)', '0 AZN', '0 AZN', '15.30 AZN'],
            ['Artificial intelligence (Gemini)', '0 AZN', '≈ 98.60 AZN', '≈ 986 AZN']
        ],
        costTotal: ['Total per month', '0 AZN', '≈ 136 AZN', '≈ 1,155 AZN'],
        costPerUser: ['Per user', '0 AZN', '≈ 0.14 AZN', '≈ 0.12 AZN'],
        costNote: 'Today all services run on free plans. The AI cost of one active user is about 0.10 AZN per month: a CV analysis, 2 interview practices and 2 portfolio suggestions.',
        userCostTitle: 'For you',
        userCosts: [
            { title: 'Using the platform', value: '0 AZN', text: 'All features are free.' },
            { title: 'Free learning path', value: '0 AZN', text: 'Free courses only: freeCodeCamp, Microsoft Learn and others.' },
            { title: 'Path with certificates', value: 'Depends on you', text: 'The platform shows the price of every course in AZN and calculates the total for you.' }
        ],

        contactTitle: 'Help and complaints',
        contactLead: 'Have a problem, a question or an idea? Write to us — we usually reply within 24 hours.',
        phone: 'Phone',
        whatsapp: 'WhatsApp',
        whatsappText: 'Send a message',
        email: 'Email: complaints and suggestions',
        emailSubject: 'CareerPath AI — complaint / suggestion',
        support: 'Technical support: Jale Hasanli, developer',
        footer: '© 2026 CareerPath AI · “AI and the Future of Work” Ideathon'
    },

    ru: {
        nav: { how: 'Как работает', video: 'Видео', install: 'Установка', faq: 'Вопросы', costs: 'Затраты', contact: 'Контакты' },
        login: 'Войти',
        cabinet: 'В кабинет',
        heroTitle: 'Центр помощи',
        heroText: 'Как работает CareerPath AI, как установить его на телефон и что делать, если что-то пошло не так, — всё в одном месте.',

        howTitle: 'Как это работает',
        howLead: 'Шесть шагов от CV до первой стажировки.',
        steps: [
            { title: 'Зарегистрируйтесь', text: 'Создайте аккаунт с e-mail и паролем. Это займёт меньше минуты.' },
            { title: 'Загрузите CV', text: 'В разделе «Мой профиль» загрузите CV в формате PDF. AI проанализирует навыки, опыт и качество CV.' },
            { title: 'Выберите целевую профессию', text: 'Выберите одну из профессий, которые предложит AI, или впишите любую. Платформа покажет, каких навыков не хватает.' },
            { title: 'Получите учебный план', text: 'В разделе «Обучение» — бесплатные и платные курсы для каждого недостающего навыка и итоговая стоимость плана в AZN.' },
            { title: 'Получите опыт', text: 'В разделе «Опыт и стажировки» — подходящие стажировки, проекты и волонтёрство с процентом совпадения.' },
            { title: 'Подготовьтесь к интервью и соберите портфолио', text: 'AI задаёт вопросы собеседования, оценивает ответы и предлагает реальные проекты для портфолио под вашу профессию.' }
        ],

        videoTitle: 'Видеоинструкция',
        videoLead: 'Короткое видео, где все возможности платформы показаны шаг за шагом.',
        videoSoon: 'Видео скоро появится',

        installTitle: 'Установите как приложение',
        installLead: 'Добавьте CareerPath AI на телефон или компьютер как приложение: своя иконка, полный экран, без панелей браузера. App Store и Play Market не нужны.',
        platforms: {
            iphone: { name: 'iPhone / iPad', steps: ['Откройте сайт в Safari.', 'Нажмите кнопку «Поделиться» (квадрат со стрелкой) внизу.', 'Выберите «На экран Домой».', 'Нажмите «Добавить» — иконка CareerPath AI появится на главном экране.'] },
            android: { name: 'Android', steps: ['Откройте сайт в Chrome.', 'Нажмите меню ⋮ в правом верхнем углу.', 'Выберите «Установить приложение» или «Добавить на главный экран».', 'Подтвердите кнопкой «Установить».'] },
            mac: { name: 'Mac', steps: ['В Chrome: нажмите значок установки справа в адресной строке, затем «Установить».', 'В Safari: меню File → «Add to Dock».', 'CareerPath AI появится в Dock и в папке «Программы».'] },
            windows: { name: 'Windows', steps: ['Откройте сайт в Chrome или Edge.', 'Нажмите значок установки справа в адресной строке.', 'Выберите «Установить» — CareerPath AI появится в меню «Пуск».'] }
        },

        faqTitle: 'Вопросы и проблемы',
        faqLead: 'Самые частые вопросы. Не нашли ответ — напишите нам ниже.',
        faq: [
            { q: 'Почему сайт в первый раз открывается медленно?', a: 'Сервер работает на бесплатном тарифе и «засыпает» через 15 минут без посетителей. Первый запрос будит его, это может занять до минуты. Дальше всё работает быстро.' },
            { q: 'Пишет «AI-сервис временно недоступен». Что делать?', a: 'Когда AI получает много запросов одновременно, он может быть занят какое-то время. Подождите минуту и попробуйте снова. Если проблема не уходит, напишите нам.' },
            { q: 'CV не загружается или не читается', a: 'Принимается только текстовый PDF до 5 МБ. Сканы и фото не подойдут. Пересохраните CV из Word или Google Docs через «Сохранить как PDF».' },
            { q: 'Не работает ответ голосом', a: 'Голосовой ответ работает в Google Chrome и Safari. Когда браузер попросит доступ к микрофону, нажмите «Разрешить». На Mac: Системные настройки → Конфиденциальность и безопасность → Микрофон.' },
            { q: 'Анализ CV на другом языке', a: 'Переключите язык вверху — анализ автоматически подготовится заново на выбранном языке.' },
            { q: 'Я забыл(а) пароль', a: 'Восстановление пароля скоро появится. Пока напишите нам на e-mail — поможем восстановить доступ.' },
            { q: 'Мои данные в безопасности?', a: 'Перед отправкой CV в AI из него автоматически удаляются телефон и e-mail. Пароли хранятся в зашифрованном виде. Ваши данные не продаются и не передаются третьим лицам.' },
            { q: 'Платформа платная?', a: 'Нет, CareerPath AI бесплатный. Если вы выберете платный курс или сертификат, оплачиваете его напрямую на сайте самого курса.' }
        ],

        costsTitle: 'Прозрачность затрат',
        costsLead: 'Открыто показываем, сколько стоит работа платформы и сколько обучение стоит вам. Суммы по курсу 1 USD = 1,70 AZN, «≈» — оценка.',
        costHeaders: ['', 'Сейчас', '1 000 активных пользователей', '10 000 активных пользователей'],
        costRows: [
            ['Сервер (Render)', '0 AZN', '11,90 AZN', '85 AZN'],
            ['База данных (Neon)', '0 AZN', '≈ 25,50 AZN', '≈ 68 AZN'],
            ['Сайт (Netlify)', '0 AZN', '0 AZN', '15,30 AZN'],
            ['Искусственный интеллект (Gemini)', '0 AZN', '≈ 98,60 AZN', '≈ 986 AZN']
        ],
        costTotal: ['Итого в месяц', '0 AZN', '≈ 136 AZN', '≈ 1 155 AZN'],
        costPerUser: ['На одного пользователя', '0 AZN', '≈ 0,14 AZN', '≈ 0,12 AZN'],
        costNote: 'Сейчас все сервисы работают на бесплатных тарифах. AI-расходы на одного активного пользователя — около 0,10 AZN в месяц: анализ CV, 2 тренировки интервью и 2 подборки портфолио.',
        userCostTitle: 'Для вас',
        userCosts: [
            { title: 'Пользование платформой', value: '0 AZN', text: 'Все функции бесплатны.' },
            { title: 'Бесплатный путь обучения', value: '0 AZN', text: 'Только бесплатные курсы: freeCodeCamp, Microsoft Learn и другие.' },
            { title: 'Путь с сертификатами', value: 'Зависит от вас', text: 'Платформа показывает цену каждого курса в AZN и сама считает итоговую сумму.' }
        ],

        contactTitle: 'Помощь и жалобы',
        contactLead: 'Есть проблема, вопрос или предложение? Напишите нам — обычно отвечаем в течение 24 часов.',
        phone: 'Телефон',
        whatsapp: 'WhatsApp',
        whatsappText: 'Написать',
        email: 'E-mail: жалобы и предложения',
        emailSubject: 'CareerPath AI — жалоба / предложение',
        support: 'Техническая поддержка: Джале Гасанли, разработчик',
        footer: '© 2026 CareerPath AI · Идеатон «Искусственный интеллект и будущее работы»'
    }
};

export default content;