export const assistantDoctorTours = {
    assistantHome: [
        {
            title: 'Xush kelibsiz!',
            description:
                "Bu sizning bosh sahifangiz. Keling, asosiy bo'limlar bilan qisqacha tanishib chiqamiz.",
        },
        {
            element: '[data-tour="assistant-home-stats"]',
            title: 'Vazifalar statistikasi',
            description:
                "Sizga biriktirilgan tekshiruvlar soni holati bo'yicha: kutilayotgan, jarayondagi va yakunlangan.",
        },
        {
            element: '[data-tour="assistant-home-tasks"]',
            title: "Vazifalar ro'yxati",
            description:
                "Sizga topshirilgan bemorlar va ularning tekshiruvlari. Har bir vazifa holati ko'rsatiladi.",
        },
        {
            element: '[data-tour="assistant-home-task-card"]',
            title: 'Vazifa kartasi',
            description:
                "Bemor ismi, tekshiruv nomi va holati. Vazifani boshlash uchun tegishli bo'limga o'ting.",
        },
        {
            element: '[data-tour="assistant-home-progress"]',
            title: 'Tekshiruvlar jarayoni',
            description:
                "Yakunlangan tekshiruvlarning umumiy foizi. Diagrammada kutilayotgan, jarayondagi va tugallangan vazifalar nisbati ko'rinadi.",
        },
        {
            element: '[data-tour="assistant-home-reload"]',
            title: "Ma'lumotlarni yangilash",
            description:
                "Raqamlar o'zgarmagandek tuyulsa yoki yangi vazifa kelgan bo'lsa, shu tugma bilan sahifani yangilang.",
        },
    ],

    assistantPatients: [
        {
            element: '[data-tour="assistant-list-search"]',
            title: 'Bemorni qidirish',
            description: "Ism yoki familiya yozing, ro'yxat o'sha zahoti filtrlanadi.",
        },
        {
            element: '[data-tour="assistant-list-view"]',
            title: "Ko'rinishni almashtirish",
            description: "Vazifalarni jadval yoki kartochkalar ko'rinishida ko'rishingiz mumkin.",
        },
        {
            element: '[data-tour="assistant-list-payfilter"]',
            title: "To'lov bo'yicha filtr",
            description: "To'langan yoki to'lanmagan vazifalarni ajratib ko'rsatish.",
        },
        {
            element: '[data-tour="assistant-list-statusfilter"]',
            title: 'Holat bo\'yicha filtr',
            description: "Kutilmoqda, jarayonda, yakunlangan yoki bekor qilingan vazifalarni tanlash.",
        },
        {
            element: '[data-tour="assistant-list-content"]',
            title: 'Vazifani oching',
            description:
                "Bemor ustiga bosing: vazifa tafsilotlarini ko'rasiz, natijani kiritasiz yoki vazifani yakunlaysiz. To'lanmagan bemorga kira olmaysiz.",
        },
    ],

    assistantTaskDetail: [
        {
            element: '[data-tour="assistant-detail-info"]',
            title: 'Bemor va vazifa ma\'lumotlari',
            description: "Bemor telefoni, manzili, xizmat nomi va so'ralgan sana.",
        },
        {
            element: '[data-tour="assistant-detail-task"]',
            title: 'Vazifa tafsilotlari',
            description: "Shikoyat, xizmat turi, yuboruvchi, boshlangan va yakunlangan vaqtlar.",
        },
        {
            element: '[data-tour="assistant-detail-start"]',
            title: 'Vazifani boshlash',
            description:
                "Natija kiritishni boshlash uchun avval vazifani boshlang. Tugma bosilgach holat «Jarayonda» ga o'tadi.",
        },
    ],

    assistantTaskDetailResult: [
        {
            element: '[data-tour="assistant-detail-result-text"]',
            title: 'Natija matni',
            description: "Tekshiruv natijasi yoki xulosani shu yerga yozing.",
        },
        {
            element: '[data-tour="assistant-detail-result-file"]',
            title: 'Natija fayli',
            description: "Rentgen, tahlil yoki boshqa faylni biriktirishingiz mumkin (ixtiyoriy).",
        },
        {
            element: '[data-tour="assistant-detail-actions"]',
            title: 'Saqlash yoki yakunlash',
            description:
                "«Natijani saqlash» — oraliq saqlash. «Vazifani yakunlash» — natijani yuborib vazifani yopadi.",
        },
        {
            element: '[data-tour="assistant-detail-save"]',
            title: 'Natijani saqlash',
            description: "Kiritilgan natijani saqlaydi, lekin vazifa holati «Jarayonda» bo'lib qoladi.",
        },
        {
            element: '[data-tour="assistant-detail-complete"]',
            title: 'Vazifani yakunlash',
            description:
                "Natijani yuborib vazifani yakunlaydi. Shundan keyin natija faqat ko'rish uchun bo'ladi.",
        },
    ],

    assistantTasks: [
        {
            element: '[data-tour="assistant-tasks-search"]',
            title: 'Bemorni qidirish',
            description: "Ism yoki familiya yozing, ro'yxat o'sha zahoti filtrlanadi.",
        },
        {
            element: '[data-tour="assistant-tasks-view"]',
            title: "Ko'rinishni almashtirish",
            description: "Bemorni jadval yoki kartochkalar ko'rinishida ko'rishingiz mumkin.",
        },
        {
            element: '[data-tour="assistant-tasks-payfilter"]',
            title: "To'lov bo'yicha filtr",
            description: "To'langan yoki to'lanmagan bemorlarni ajratib ko'rsatish.",
        },
        {
            element: '[data-tour="assistant-tasks-statusfilter"]',
            title: "Holat bo'yicha filtr",
            description: "Kutilmoqda, jarayonda, bajarildi yoki bekor qilingan vazifalarni tanlash.",
        },
        {
            element: '[data-tour="assistant-tasks-content"]',
            title: 'Bemorni oching',
            description:
                "Bemor ustiga bosing: kunlik reja va xizmat tafsilotlarini ko'rasiz. To'lanmagan bemorga kira olmaysiz.",
        },
    ],

    assistantTaskPTaskDetail: [
        {
            element: '[data-tour="assistant-ptask-info"]',
            title: 'Bemor va xizmat ma\'lumotlari',
            description: "Telefon, xizmat nomi, narxi va jami kunlar soni.",
        },
        {
            element: '[data-tour="assistant-ptask-days"]',
            title: 'Kunlik reja',
            description:
                "Har bir kun alohida kartada. Kun ustiga bosing: o'sha kunning vazifasini boshlaysiz yoki yakunlaysiz.",
        },
    ],

    assistantTaskPTaskDay: [
        {
            element: '[data-tour="assistant-ptask-day-head"]',
            title: 'Kun tafsiloti',
            description: "Tanlangan kun raqami va xizmat nomi.",
        },
        {
            element: '[data-tour="assistant-ptask-day-status"]',
            title: 'Vazifa holati',
            description: "Kunning joriy holati: kutilmoqda, jarayonda yoki bajarildi.",
        },
        {
            element: '[data-tour="assistant-ptask-start"]',
            title: 'Vazifani boshlash',
            description:
                "Natija kiritishni boshlash uchun avval vazifani boshlang. Holat «Jarayonda» ga o'tadi.",
        },
        {
            element: '[data-tour="assistant-ptask-file"]',
            title: 'Natija fayli',
            description: "Rasm yoki PDF faylni biriktirishingiz mumkin (ixtiyoriy).",
        },
        {
            element: '[data-tour="assistant-ptask-comment"]',
            title: 'Izoh',
            description: "Bajarilgan ish, kuzatuv yoki tavsiyalarni shu yerga yozing.",
        },
        {
            element: '[data-tour="assistant-ptask-finish"]',
            title: 'Yakunlash',
            description:
                "Natijani yuborib vazifani yakunlaydi. Shundan keyin natija faqat ko'rish uchun bo'ladi.",
        },
        {
            element: '[data-tour="assistant-ptask-done"]',
            title: 'Yakunlangan vazifa',
            description:
                "Saqlangan natija matni va faylni ko'rish imkoniyati. Fayl ustiga bosib kattalashtirib ko'rish mumkin.",
        },
    ],

    assistantExaminationPatients: [
        {
            element: '[data-tour="assistant-exam-search"]',
            title: 'Bemorni qidirish',
            description: "Ism yoki familiya yozing, ro'yxat o'sha zahoti filtrlanadi.",
        },
        {
            element: '[data-tour="assistant-exam-view"]',
            title: "Ko'rinishni almashtirish",
            description: "Bemorni jadval yoki kartochkalar ko'rinishida ko'rishingiz mumkin.",
        },
        {
            element: '[data-tour="assistant-exam-payfilter"]',
            title: "To'lov bo'yicha filtr",
            description: "To'langan yoki to'lanmagan bemorlarni ajratib ko'rsatish.",
        },
        {
            element: '[data-tour="assistant-exam-statusfilter"]',
            title: "Holat bo'yicha filtr",
            description: "Kutilmoqda, jarayonda, yakunlangan yoki bekor qilingan vazifalarni tanlash.",
        },
        {
            element: '[data-tour="assistant-exam-content"]',
            title: 'Bemorni oching',
            description:
                "Bemor ustiga bosing: ko'rik tafsilotlarini ko'rasiz, natijani kiritasiz yoki vazifani yakunlaysiz. To'lanmagan bemorga kira olmaysiz.",
        },
    ],

    assistantExaminationDetail: [
        {
            element: '[data-tour="assistant-exam-detail-info"]',
            title: 'Bemor va vazifa ma\'lumotlari',
            description: "Bemor telefoni, xizmat nomi va so'ralgan sana.",
        },
        {
            element: '[data-tour="assistant-exam-detail-task"]',
            title: 'Vazifa tafsilotlari',
            description: "Shikoyat, xizmat turi, yuboruvchi, narxi va davomiyligi.",
        },
        {
            element: '[data-tour="assistant-exam-detail-start"]',
            title: 'Vazifani boshlash',
            description:
                "Natija kiritishni boshlash uchun avval vazifani boshlang. Tugma bosilgach holat «Jarayonda» ga o'tadi.",
        },
        {
            element: '[data-tour="assistant-exam-detail-result-text"]',
            title: 'Natija matni',
            description: "Tekshiruv natijasi yoki xulosani shu yerga yozing.",
        },
        {
            element: '[data-tour="assistant-exam-detail-result-file"]',
            title: 'Natija fayli',
            description: "Rentgen, tahlil yoki boshqa faylni biriktirishingiz mumkin (ixtiyoriy).",
        },
        {
            element: '[data-tour="assistant-exam-detail-actions"]',
            title: 'Saqlash yoki yakunlash',
            description:
                "«Natijani saqlash» — oraliq saqlash. «Vazifani yakunlash» — natijani yuborib vazifani yopadi.",
        },
        {
            element: '[data-tour="assistant-exam-detail-save"]',
            title: 'Natijani saqlash',
            description: "Kiritilgan natijani saqlaydi, lekin vazifa holati «Jarayonda» bo'lib qoladi.",
        },
        {
            element: '[data-tour="assistant-exam-detail-complete"]',
            title: 'Vazifani yakunlash',
            description:
                "Natijani yuborib vazifani yakunlaydi. Shundan keyin natija faqat ko'rish uchun bo'ladi.",
        },
    ],
}