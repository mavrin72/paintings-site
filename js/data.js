/* ============================================================
   ВСІ ДАНІ САЙТУ — редагуйте тільки цей файл.
   Порожнє поле ("") на сайті просто не показується.
   ============================================================ */

window.SITE = {
  name: "Віталій Свищ",
  role: "Сучасний український художник",
  city: "Львів, Україна",
  heroImage: "assets/works/black-hole-hand.jpg", // картина, з якої складається мозаїка на першому екрані
  heroFocusY: 0.35,                               // яку частину картини показувати по вертикалі (0 — верх, 1 — низ)
  portrait: "assets/works/portrait.jpg",
  manifesto: "Живопис — не відповідь, а інструмент мислення",

  contacts: {
    instagram: "https://instagram.com/assa_kussaartist",
    instagramHandle: "@assa_kussaartist",
    telegram: "",   // напр. "https://t.me/username"
    email: "",      // напр. "name@gmail.com"
  },
  enquireLink: "https://ig.me/m/assa_kussaartist", // кнопка «Запитати про роботу»
};

/* Серії робіт. Кожна серія має свої кольори: сторінка «перефарбовується»,
   коли гортаєш до неї.
   status: "available" | "sold" | ""
   TODO: назви, розміри, роки, ціни — уточнити у Віталія (зараз робочі). */
window.SERIES = [
  {
    id: "blue",
    title: "Синя серія",
    kicker: "Космос · покрови · порожнеча",
    text: "Прозорі покрови, чорна діра, зоряні блоки ультрамарину. Про межу між видимим і тим, що за ним приховано.",
    theme: { bg: "#0c1c6b", fg: "#f1f4ff", accent: "#9db8ff" },
    stars: true,
    works: [
      { image: "assets/works/black-hole-hand.jpg", title: "Чорна діра", medium: "акрил, полотно", size: "", year: "2026", price: "", status: "available",
        text: "Спроба зафіксувати чорну діру на полотні: прозора тканина і рука, що тягнеться до порожнечі." },
      { image: "assets/works/skeleton-rose.jpg", title: "Троянда", medium: "акрил, полотно", size: "", year: "2026", price: "", status: "available", text: "" },
      { image: "assets/works/ghost-back.jpg", title: "Під покровом", medium: "акрил, полотно", size: "", year: "2026", price: "", status: "available", text: "" },
      { image: "assets/works/ghost-standing.jpg", title: "Постать", medium: "акрил, полотно", size: "", year: "2026", price: "", status: "available", text: "" },
      { image: "assets/works/ghost-kneeling.jpg", title: "Молитва", medium: "акрил, полотно", size: "", year: "2026", price: "", status: "available", text: "" },
    ],
  },
  {
    id: "garden",
    title: "Геометрія саду",
    kicker: "Люди · природа · площини",
    text: "Тіла й рослини, складені з геометричних площин і м’яких градієнтів. Сад як простір, де людина і природа говорять однією мовою.",
    theme: { bg: "#e4e9dc", fg: "#18210f", accent: "#7b5bb8" },
    works: [
      { image: "assets/works/garden-legs.jpg", title: "Прогулянка", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/purple-trees.jpg", title: "Дерева", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/walking-legs.jpg", title: "Крок", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/pink-garden.jpg", title: "Рожевий сад", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/skirt-legs.jpg", title: "Двоє", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/flowers-feet.jpg", title: "Квіти", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
    ],
  },
  {
    id: "carpathians",
    title: "Дорога в Карпати",
    kicker: "Гори · ліс · рельєф",
    text: "Рельєфні роботи з вирізаного дерева: шари гір, лісу й води, зібрані в об’ємні пейзажі.",
    theme: { bg: "#27245a", fg: "#efeaff", accent: "#c3b3ff" },
    works: [
      { image: "assets/works/carpathian-cutout.jpg", title: "Дорога в Карпати", medium: "акрил, дерево", size: "", year: "", price: "", status: "available",
        text: "Рельєфна робота: вирізані шари гір, лісу й води." },
      { image: "assets/works/oil-pump.jpg", title: "Качалка", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
    ],
  },
  {
    id: "other",
    title: "Поза серіями",
    kicker: "Окремі роботи",
    text: "Роботи, що стоять окремо: вибухи кольору, шум, потоки.",
    theme: { bg: "#f1ece3", fg: "#1a1410", accent: "#d8452b" },
    works: [
      { image: "assets/works/pastel-figure.jpg", title: "А що, якщо?", medium: "акрил, полотно", size: "", year: "2026", price: "", status: "available", text: "" },
      { image: "assets/works/red-sky.jpg", title: "Вибух", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/yellow-dots.jpg", title: "Жовтий шум", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/black-stream.jpg", title: "Потік", medium: "акрил, полотно", size: "", year: "", price: "", status: "available", text: "" },
    ],
  },
];

/* Виставки — від найновішої. image — картинка, що з’являється при наведенні.
   TODO: уточнити роки. */
window.EXHIBITIONS = [
  { date: "15.08 — 28.08.2026", title: "А що, якщо?", type: "Персональна виставка",
    venue: "BAK Art Gallery", place: "вул. Героїв УПА, 12, Львів", note: "Кураторка — Марія Бак",
    image: "assets/works/pastel-figure.jpg" },
  { date: "15.05", title: "Дорога в Карпати", type: "Презентація виставки картин",
    venue: "KONTORA Art Hall", place: "вул. Шпитальна, 11, Львів", note: "",
    image: "assets/works/carpathian-cutout.jpg" },
  { date: "18.03 — 07.04", title: "Геометрія саду", type: "Виставка",
    venue: "Центр сучасного мистецтва, Ратуша", place: "Івано-Франківськ", note: "",
    image: "assets/works/purple-trees.jpg" },
];

/* Біографія: перший абзац — велика цитата, що «проявляється» при прокручуванні. */
window.ABOUT = {
  quote: "Я не прагну відтворювати світ таким, яким ми його бачимо. Мене більше цікавить те, що приховане за видимим: ідеї, питання, внутрішня напруга, відчуття, які важко сформулювати словами.",
  paragraphs: [
    "Саме тому кожна серія моїх робіт починається не з образу, а з думки.",
    "Я не прив’язую себе до однієї теми чи сюжету. Людина, природа, архітектура або космос — це різні способи говорити про одне й те саме: пошук сенсу, межі людського досвіду та наше прагнення зрозуміти світ трохи глибше.",
  ],
};
