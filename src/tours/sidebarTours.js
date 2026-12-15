const nav = (to) => `[data-tour="nav:${to}"]`

const common = {
  collapse: {
    element: '[data-tour="nav-collapse"]',
    title: 'Menyuni yig‘ish',
    description: "Bu tugma menyuni ixcham holatga o'tkazadi, ish maydoni kengayadi. Holat eslab qolinadi.",
  },
  profileCard: {
    element: '[data-tour="nav-me"]',
    title: 'Siz kimsiz',
    description: "Bu yerda tizimga kirgan hisobingiz ko'rinadi.",
  },
  logout: {
    element: '[data-tour="nav-logout"]',
    title: 'Chiqish',
    description: "Ishingiz tugagach, tizimdan xavfsiz chiqish uchun shu tugmani bosing.",
  },
}

const welcome = (text) => ({
  title: 'Xush kelibsiz!',
  description: text,
})

export const sidebarTours = {
  doctor: [
    welcome("Bu chap menyu. Keling, uning har bir bo'limi nima uchun kerakligini ko'rib chiqamiz."),
    { element: nav('/doctor'), title: 'Bosh sahifa', description: "Umumiy statistika va oxirgi bemorlar. Ishni shu yerdan boshlaysiz." },
    {
      element: nav('/doctor/patients/waitings'),
      title: 'Kutilayotgan bemorlar',
      description:
        "Hali davolash rejasi yozilmagan bemorlar. Raqam ularning sonini ko'rsatadi. Ichida ikki yo'nalish bor: diagnostikaga yuborish va davolash rejasi yozish.",
    },
    {
      element: nav('/doctor/patients/waitings?flow=diagnostics'),
      title: 'Diagnostikaga yuborish',
      description: "Bemorga tekshiruv (rentgen, tahlil va h.k.) buyurasiz yoki ko'rikni izoh bilan yakunlaysiz.",
    },
    {
      element: nav('/doctor/patients/waitings?flow=treatments'),
      title: 'Davolash rejasi',
      description: "Diagnostika natijalarini ko'rib, kunlar bo'yicha dori va muolajalar rejasini yozasiz.",
    },
    {
      element: nav('/doctor/patients/progresses'),
      title: 'Jarayondagi bemorlar',
      description: "Davolanishi davom etayotgan bemorlar. Har kunlik muolajalarni belgilab borasiz va oxirida rejani yakunlaysiz.",
    },
    {
      element: nav('/doctor/patients/completeds'),
      title: 'Yakunlangan bemorlar',
      description: "Davolanishi tugagan bemorlar arxivi. Eski rejalar va natijalarni faqat ko'rish mumkin.",
    },
    {
      element: nav('/doctor/rooms/all-rooms'),
      title: 'Xonalar',
      description: "Qavatlar, xonalar va yotoqlarning bo'sh/band holati hamda kunlik narxlar. Yotib davolash rejasini yozishdan oldin shu yerdan qarang.",
    },
    {
      element: nav('/doctor/profile'),
      title: 'Shaxsiy kabinet',
      description: "Profilingiz, aloqa ma'lumotlari va tayyor davolash shablonlaringiz shu yerda.",
    },
    common.collapse,
    common.profileCard,
    common.logout,
  ],

  assistantDoctor: [
    welcome("Bu chap menyu. Har bir bo'lim nima uchun kerakligini qisqacha ko'rib chiqamiz."),
    { element: nav('/doctor'), title: 'Bosh sahifa', description: "Umumiy ko'rinish va statistika." },
    { element: nav('/doctor/patients/waitings'), title: 'Diagnostik bemorlar', description: "Diagnostikaga yuborilgan va natija kutayotgan bemorlar." },
    { element: nav('/doctor/patients/tasks'), title: 'Biriktirilgan bemorlar', description: "Sizga topshirilgan bemorlar va ular bo'yicha vazifalar." },
    { element: nav('/doctor/patients/examinations'), title: "Ko'rikdagi bemorlar", description: "Hozir ko'rikdan o'tayotgan bemorlar ro'yxati." },
    { element: nav('/doctor/profile'), title: 'Shaxsiy kabinet', description: "Profilingiz va aloqa ma'lumotlaringiz." },
    common.collapse,
    common.profileCard,
    common.logout,
  ],

  resNurse: [
    welcome("Bu chap menyu. Qabul hamshirasi sifatida ishlaydigan bo'limlaringiz shu yerda."),
    { element: nav('/nurse'), title: 'Bosh sahifa', description: "Kunlik umumiy ko'rinish." },
    { element: nav('/nurse/patients/patients'), title: "Bemorlar ro'yxati", description: "Bemorlarni qidirish, yangi bemor ro'yxatga olish va ma'lumotlarini ko'rish." },
    { element: nav('/nurse/services'), title: 'Xizmatlar', description: "Bemorlarga ko'rsatiladigan xizmatlar va ularning holati." },
    { element: nav('/nurse/rooms/all-rooms/'), title: 'Xonalar', description: "Xonalar va yotoqlarning bo'sh/band holati." },
    { element: nav('/nurse/profile'), title: 'Shaxsiy kabinet', description: "Profilingiz va aloqa ma'lumotlaringiz." },
    common.collapse,
    common.profileCard,
    common.logout,
  ],

  nurse: [
    welcome("Bu chap menyu. Hamshira sifatida kerak bo'ladigan bo'limlar shu yerda."),
    { element: nav('/nurse'), title: 'Bosh sahifa', description: "Kunlik umumiy ko'rinish." },
    { element: nav('/nurse/patients'), title: 'Bemor qidirish', description: "Ism bo'yicha bemorni topib, uning muolajalarini belgilaysiz." },
    { element: nav('/nurse/inpatients'), title: 'Yotib davolanayotgan bemorlar', description: "Statsionarda yotgan bemorlar va ularning kunlik muolajalari." },
    { element: nav('/nurse/profile'), title: 'Shaxsiy kabinet', description: "Profilingiz va aloqa ma'lumotlaringiz." },
    common.collapse,
    common.profileCard,
    common.logout,
  ],

  patient: [
    welcome("Bu chap menyu. Davolanishingiz haqidagi hamma narsa shu yerda."),
    { element: nav('/me'), title: 'Bosh sahifa', description: "Sizning umumiy ma'lumotlaringiz." },
    { element: nav('/me/treatments/progresses'), title: 'Davolanish jarayonim', description: "Hozirgi davolanishingiz: kunlik dori va muolajalar hamda ularning bajarilishi." },
    { element: nav('/me/treatments/completeds'), title: 'Yakunlangan davolanishlarim', description: "Tugagan davolanishlaringiz tarixi va natijalar." },
    { element: nav('/me/profile'), title: 'Shaxsiy kabinet', description: "Shaxsiy ma'lumotlaringiz." },
    common.collapse,
    common.profileCard,
    common.logout,
  ],

  admin: [
    welcome("Bu chap menyu. Admin sifatida klinikaning hamma bo'limlarini shu yerdan boshqarasiz."),
    { element: nav('/admin'), title: 'Bosh sahifa', description: "Klinikaning umumiy statistikasi." },
    { element: nav('/admin/patients'), title: 'Barcha bemorlar', description: "Klinikadagi barcha bemorlar ro'yxati va ularning ma'lumotlari." },
    { element: nav('/admin/services'), title: 'Servislar', description: "Klinika xizmatlari, narxlari va ularni bajaruvchi xodimlarni boshqarish." },
    { element: nav('/admin/rooms/all-rooms'), title: 'Xonalar', description: "Xona, qavat va yotoqlarni qo'shish va tahrirlash." },
    { element: nav('/admin/doctors'), title: 'Barcha xodimlar', description: "Klinika xodimlarini qo'shish, rollarini belgilash va tahrirlash." },
    { element: nav('/admin/external-doctors'), title: 'Tashqi xodimlar', description: "Klinikadan tashqaridan jalb qilingan mutaxassislar." },
    { element: nav('/admin/medicines'), title: 'Dorilar', description: "Dori-darmonlar ro'yxati va narxlari. Shifokorlar davolash rejasida shulardan tanlaydi." },
    common.collapse,
    common.profileCard,
    common.logout,
  ],

  cashier: [
    welcome("Bu chap menyu. To'lovlarning hamma turlari shu yerda."),
    { element: nav('/cashier'), title: 'Bosh sahifa', description: "Kassaning umumiy ko'rinishi." },
    { element: nav('/cashier/patients'), title: 'Barcha bemorlar', description: "Bemorlarni qidirish va ularning to'lov holatini ko'rish." },
    { element: nav('/cashier/payments/treatments'), title: "Davolanish to'lovlari", description: "Davolash rejasi bo'yicha bemorlardan olinadigan to'lovlar." },
    { element: nav('/cashier/payments/visits'), title: "Doktor ko'rik to'lovlari", description: "Shifokor ko'rigi uchun to'lov. To'lanmaguncha shifokor davolashni boshlay olmaydi." },
    { element: nav('/cashier/payments/services'), title: "Tashqi bemor to'lovlari", description: "Klinikaga biriktirilmagan, faqat xizmatga kelgan bemorlar to'lovi." },
    { element: nav('/cashier/payments/doctor-services'), title: "Biriktirilgan bemor to'lovlari", description: "Shifokorga biriktirilgan bemorlarga buyurilgan xizmatlar to'lovi." },
    { element: nav('/cashier/payments/cancelled'), title: 'Bekor qilinganlar', description: "Bekor qilingan to'lovlar tarixi." },
    common.collapse,
    common.profileCard,
    common.logout,
  ],
}