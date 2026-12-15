export const doctorTours = {
  home: [
    {
      title: 'Xush kelibsiz!',
      description:
        "Bu sizning bosh sahifangiz. Keling, asosiy bo'limlar bilan qisqacha tanishib chiqamiz.",
    },
    {
      element: '[data-tour="home-stats"]',
      title: 'Bemorlar statistikasi',
      description:
        "Sizga biriktirilgan bemorlar soni holati bo'yicha shu yerda ko'rinadi: kutilayotgan, jarayondagi va yakunlangan.",
    },
    {
      element: '[data-tour="home-patients"]',
      title: "Bemorlar ro'yxati",
      description:
        "Oxirgi bemorlar, ularning shikoyati va holati. To'liq ro'yxat chap menyudagi bo'limlarda.",
    },
    {
      element: '[data-tour="home-progress"]',
      title: 'Davolash jarayoni',
      description: "Davolashi tugagan bemorlarning umumiy foizi.",
    },
    {
      element: '[data-tour="home-reload"]',
      title: "Ma'lumotlarni yangilash",
      description: "Raqamlar o'zgarmagandek tuyulsa, shu tugma bilan sahifani yangilang.",
    },
  ],

  waitingPatients: [
    {
      element: '[data-tour="list-search"]',
      title: 'Bemorni qidirish',
      description: "Ism yoki familiya yozing, ro'yxat o'sha zahoti filtrlanadi.",
    },
    {
      element: '[data-tour="list-view"]',
      title: "Ko'rinishni almashtirish",
      description: "Bemorlarni jadval yoki kartochkalar ko'rinishida ko'rishingiz mumkin.",
    },
    {
      element: '[data-tour="list-content"]',
      title: 'Bemorni oching',
      description:
        "Bemor ustiga bosing: shikoyatlarini ko'rasiz, diagnostikaga yuborasiz yoki davolash rejasini yozasiz.",
    },
  ],

  waitingDiagnostics: [
    {
      element: '[data-tour="detail-info"]',
      title: 'Bemor ma\'lumotlari',
      description: "Bemorning telefoni, manzili va ro'yxatga olingan sanasi.",
    },
    {
      element: '[data-tour="detail-complaints"]',
      title: 'Shikoyatlar',
      description: "Bemor shikoyatlari ro'yxati. Har bir shikoyat uchun alohida ishlaysiz.",
    },
    {
      element: '[data-tour="complaint-card"]',
      title: 'Shikoyatni tanlang',
      description: "Shikoyat ustiga bosing — diagnostikaga yuborish yoki yakunlash formasi ochiladi.",
    },
    {
      element: '[data-tour="complaint-paylock"]',
      title: "To'lov kutilmoqda",
      description: "Ko'rik to'lovi qilinmaguncha diagnostikaga yuborish va yakunlash ochilmaydi.",
    },
    {
      element: '[data-tour="complaint-diagnostics"]',
      title: 'Diagnostikalar',
      description: "Shu shikoyat bo'yicha yuborilgan diagnostikalar va ularning holati.",
    },
    {
      element: '[data-tour="diag-all-done"]',
      title: 'Barcha ko\'riklar yakunlangan',
      description: "Barcha shikoyatlar yakunlangach, davolanish sahifasiga o'tish tugmasi chiqadi.",
    },
  ],

  waitingDiagnosticsForm: [
    {
      element: '[data-tour="form-switch"]',
      title: "Amalni tanlash",
      description: "Diagnostikaga yuborish yoki izoh bilan yakunlash — shu tugmalar orqali almashtirasiz.",
    },
    {
      element: '[data-tour="diag-picker"]',
      title: 'Shifokor va xizmatlar',
      description: "Shifokorni tanlang, uning xizmatlaridan kerakligini belgilang. Bir nechta shifokordan ham tanlash mumkin.",
    },
    {
      element: '[data-tour="diag-note"]',
      title: 'Izoh',
      description: "Ixtiyoriy izoh: masalan, natija shoshilinch kerakligini yozing.",
    },
    {
      element: '[data-tour="diag-submit"]',
      title: 'Yuborish',
      description: "Tanlangan xizmatlarni diagnostikaga yuborish uchun shu tugmani bosing.",
    },
  ],

  finishForm: [
    {
      element: '[data-tour="form-switch"]',
      title: "Amalni tanlash",
      description: "Diagnostikaga yuborish yoki izoh bilan yakunlash — shu tugmalar orqali almashtirasiz.",
    },
    {
      element: '[data-tour="finish-note"]',
      title: 'Xulosa / izoh',
      description: "Ko'rik bo'yicha xulosa yoki izohni shu yerga yozing.",
    },
    {
      element: '[data-tour="finish-submit"]',
      title: 'Yakunlash',
      description: "Yakunlangach bu shikoyat ro'yxatdan chiqadi.",
    },
  ],

  waitingTreatment: [
    {
      element: '[data-tour="detail-info"]',
      title: 'Bemor ma\'lumotlari',
      description: "Bemorning telefoni, manzili va ro'yxatga olingan sanasi.",
    },
    {
      element: '[data-tour="detail-complaints"]',
      title: 'Shikoyatlar',
      description: "Diagnostikasi bor shikoyatlar ro'yxati. Har biri uchun davolash rejasi yozasiz.",
    },
    {
      element: '[data-tour="complaint-card"]',
      title: 'Shikoyatni tanlang',
      description: "Shikoyat ustiga bosing — davolash rejasi formasi ochiladi.",
    },
    {
      element: '[data-tour="complaint-paylock"]',
      title: "To'lov kutilmoqda",
      description: "Ko'rik to'lovi qilinmaguncha reja qo'shish va yakunlash ochilmaydi.",
    },
    {
      element: '[data-tour="complaint-diagnostics"]',
      title: 'Diagnostikalar',
      description: "Shu shikoyat bo'yicha diagnostika natijalari.",
    },
  ],

  waitingTreatmentForm: [
    {
      element: '[data-tour="form-switch"]',
      title: "Amalni tanlash",
      description: "Davolash rejasi yoki izoh bilan yakunlash — shu tugmalar orqali almashtirasiz.",
    },
    {
      element: '[data-tour="plan-template"]',
      title: 'Tayyor shablon',
      description: "Tez-tez ishlatiladigan rejani shablondan tanlab, bir bosishda to'ldirishingiz mumkin.",
    },
    {
      element: '[data-tour="plan-diagnosis"]',
      title: 'Tashxis nomi',
      description: "Tashxisni shu yerga yozing. Bu maydon to'ldirilishi shart.",
    },
    {
      element: '[data-tour="plan-caretype"]',
      title: 'Davolanish turi',
      description: "Qatnab yoki yotib davolanish — shu tugmalar orqali tanlanadi.",
    },
    {
      element: '[data-tour="plan-room"]',
      title: 'Xona va yotoq',
      description: "Yotib davolanish uchun xona va bo'sh yotoq tanlanadi.",
    },
    {
      element: '[data-tour="plan-mode"]',
      title: 'Kun tartibi',
      description: "Har kuni bir xil tartib yoki har kun alohida — shu tugmalar orqali almashtirasiz.",
    },
    {
      element: '[data-tour="plan-add-day"]',
      title: 'Kun qo\'shish',
      description: "Har kun alohida rejimda kun qo'shish uchun shu tugmani bosing.",
    },
    {
      element: '[data-tour="plan-items"]',
      title: 'Muolaja / dori qatorlari',
      description: "Har bir qator: tavsif, vaqt, dori va miqdori, xizmat turi.",
    },
    {
      element: '[data-tour="plan-price"]',
      title: 'Hisob-kitob',
      description: "Tanlangan dori, xizmat va yotoq narxlari bo'yicha umumiy summa.",
    },
    {
      element: '[data-tour="plan-submit"]',
      title: 'Rejani saqlash',
      description: "Barcha maydonlar to'ldirilgach, rejani saqlash uchun shu tugmani bosing.",
    },
  ],

  progressPatients: [
    {
      element: '[data-tour="list-search"]',
      title: 'Bemorni qidirish',
      description: "Ism yoki familiya bo'yicha qidiring.",
    },
    {
      element: '[data-tour="list-content"]',
      title: 'Davolanayotgan bemorlar',
      description:
        "Bemorni ochsangiz, har kunlik muolaja va dorilarni belgilab borasiz. Hammasi bajarilgach rejani yakunlaysiz.",
    },
  ],

  completedPatients: [
    {
      element: '[data-tour="list-content"]',
      title: 'Yakunlangan bemorlar',
      description:
        "Davolanishi tugagan bemorlar arxivi. Ochsangiz, o'tgan rejalar va natijalarni ko'rasiz. Bu yerda o'zgartirib bo'lmaydi.",
    },
  ],

  rooms: [
    {
      element: '[data-tour="rooms-filters"]',
      title: 'Qidiruv va filtr',
      description: "Xonani raqami bo'yicha toping yoki faqat bo'sh yotoqli xonalarni ko'rsating.",
    },
    {
      element: '[data-tour="rooms-floors"]',
      title: 'Qavatlar',
      description: "Bitta qavatdagi xonalarni ko'rish uchun qavat tugmasini bosing.",
    },
    {
      element: '[data-tour="rooms-list"]',
      title: 'Xonalar',
      description:
        "Xona ustiga bosing: yotoqlar, band bemorlar va kunlik narx hisobi ochiladi.",
    },
  ],

  profile: [
    {
      element: '[data-tour="profile-edit"]',
      title: 'Profilni tahrirlash',
      description: "Ism, aloqa ma'lumotlari va rasmingizni shu yerdan o'zgartirasiz.",
    },
    {
      element: '[data-tour="profile-templates"]',
      title: 'Davolash shablonlari',
      description:
        "Tez-tez yoziladigan rejalarni shablon qilib saqlang. Keyin bemorga reja yozayotganda bir bosishda to'ldiriladi.",
    },
  ],
}