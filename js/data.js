/* ============================================================
   ВСІ ДАНІ САЙТУ — редагуйте тільки цей файл.
   Текст двома мовами пишеться так: { uk: "Українською", en: "In English" }.
   Звичайний рядок "..." показується однаково на обох мовах.
   Порожнє поле ("") на сайті не показується.
   ============================================================ */

window.SITE = {
  name: { uk: "Віталій Свищ", en: "Vitaly Svishch" },
  role: { uk: "Сучасний український художник", en: "Contemporary Ukrainian artist" },
  city: { uk: "Львів, Україна", en: "Lviv, Ukraine" },
  heroImage: "assets/works/black-hole-hand.jpg", // картина, з якої складається мозаїка на першому екрані
  portrait: "assets/works/portrait.jpg",          // фото в розділі «Про»
  heroFocusY: 0.35,                               // яку частину картини показувати по вертикалі (0 — верх, 1 — низ)
  manifesto: { uk: "Живопис — не відповідь, а інструмент мислення", en: "Painting is not an answer but a tool for thinking" },

  contacts: {
    instagram: "https://instagram.com/assa_kussaartist",
    instagramHandle: "@assa_kussaartist",
    telegram: "",   // напр. "https://t.me/username"
    email: "",      // напр. "name@gmail.com"
  },
  enquireLink: "https://ig.me/m/assa_kussaartist", // кнопка «Запитати про роботу»
};

const ACRYLIC_CANVAS = { uk: "акрил, полотно", en: "acrylic on canvas" };
const ACRYLIC_WOOD = { uk: "акрил, дерево", en: "acrylic on wood" };

/* Серії робіт. Кожна серія має свої кольори: сторінка «перефарбовується»,
   коли гортаєш до неї.
   status: "available" | "sold" | ""
   Справжні назви з Instagram: «Горизонт подій», «Побачення», «Абсурд», «Останній день не Помпеї».
   TODO: назви інших робіт, розміри, роки, ціни — уточнити у Віталія (зараз робочі). */
window.SERIES = [
  {
    id: "blue",
    title: { uk: "Синя серія", en: "Blue Series" },
    kicker: { uk: "Космос · покрови · порожнеча", en: "Cosmos · veils · void" },
    text: {
      uk: "Прозорі покрови, чорна діра, зоряні блоки ультрамарину. Про межу між видимим і тим, що за ним приховано.",
      en: "Translucent veils, a black hole, starry blocks of ultramarine. About the line between what we see and what hides behind it.",
    },
    theme: { bg: "#0c1c6b", fg: "#f1f4ff", accent: "#9db8ff" },
    stars: true,
    layout: "horizontal", // закріплена горизонтальна галерея (на телефоні — звичайна сітка)
    works: [
      { image: "assets/works/black-hole-hand.jpg", title: { uk: "Горизонт подій", en: "Event Horizon" }, medium: ACRYLIC_CANVAS, size: { uk: "50 × 50 см", en: "50 × 50 cm" }, year: "2026", price: "", status: "available",
        text: { uk: "Спроба зафіксувати чорну діру на полотні: прозора тканина і рука, що тягнеться до порожнечі.",
                en: "An attempt to capture a black hole on canvas: sheer fabric and a hand reaching into the void." } },
      { image: "assets/works/skeleton-rose.jpg", title: { uk: "Побачення", en: "The Date" }, medium: ACRYLIC_CANVAS, size: { uk: "90 × 55 см", en: "90 × 55 cm" }, year: "2026", price: "", status: "available", text: "" },
      { image: "assets/works/ghost-back.jpg", title: { uk: "Під покровом", en: "Under the Veil" }, medium: ACRYLIC_CANVAS, size: "", year: "2026", price: "", status: "available", text: "" },
      { image: "assets/works/ghost-standing.jpg", title: { uk: "Постать", en: "Figure" }, medium: ACRYLIC_CANVAS, size: "", year: "2026", price: "", status: "available", text: "" },
      { image: "assets/works/ghost-kneeling.jpg", title: { uk: "Молитва", en: "Prayer" }, medium: ACRYLIC_CANVAS, size: "", year: "2026", price: "", status: "available", text: "" },
    ],
  },
  {
    id: "garden",
    title: { uk: "Геометрія саду", en: "Garden Geometry" },
    kicker: { uk: "Люди · природа · площини", en: "People · nature · planes" },
    text: {
      uk: "Тіла й рослини, складені з геометричних площин і м’яких градієнтів. Сад як простір, де людина і природа говорять однією мовою.",
      en: "Bodies and plants built from geometric planes and soft gradients. The garden as a place where people and nature speak the same language.",
    },
    theme: { bg: "#e4e9dc", fg: "#18210f", accent: "#7b5bb8" },
    works: [
      { image: "assets/works/garden-legs.jpg", title: { uk: "Прогулянка", en: "Walk" }, medium: ACRYLIC_CANVAS, size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/purple-trees.jpg", title: { uk: "Дерева", en: "Trees" }, medium: ACRYLIC_CANVAS, size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/walking-legs.jpg", title: { uk: "Крок", en: "Step" }, medium: ACRYLIC_CANVAS, size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/pink-garden.jpg", title: { uk: "Рожевий сад", en: "Pink Garden" }, medium: ACRYLIC_CANVAS, size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/skirt-legs.jpg", title: { uk: "Двоє", en: "Two" }, medium: ACRYLIC_CANVAS, size: "", year: "", price: "", status: "available", text: "" },
      { image: "assets/works/flowers-feet.jpg", title: { uk: "Квіти", en: "Flowers" }, medium: ACRYLIC_CANVAS, size: "", year: "", price: "", status: "available", text: "" },
    ],
  },
  {
    id: "carpathians",
    title: { uk: "Дорога в Карпати", en: "Road to the Carpathians" },
    kicker: { uk: "Гори · ліс · рельєф", en: "Mountains · forest · relief" },
    text: {
      uk: "Рельєфні роботи з вирізаного дерева: шари гір, лісу й води, зібрані в об’ємні пейзажі.",
      en: "Relief works in cut wood: layers of mountains, forest and water assembled into three-dimensional landscapes.",
    },
    theme: { bg: "#27245a", fg: "#efeaff", accent: "#c3b3ff" },
    works: [
      { image: "assets/works/carpathian-cutout.jpg", title: { uk: "Дорога в Карпати", en: "Road to the Carpathians" }, medium: ACRYLIC_WOOD, size: "", year: "", price: "", status: "available",
        text: { uk: "Рельєфна робота: вирізані шари гір, лісу й води.", en: "A relief piece: cut layers of mountains, forest and water." } },
      { image: "assets/works/oil-pump.jpg", title: { uk: "Качалка", en: "Pumpjack" }, medium: ACRYLIC_CANVAS, size: "", year: "", price: "", status: "available", text: "" },
    ],
  },
  {
    id: "other",
    title: { uk: "Поза серіями", en: "Standalone Works" },
    kicker: { uk: "Окремі роботи", en: "Single pieces" },
    text: {
      uk: "Роботи, що стоять окремо: вибухи кольору, шум, потоки.",
      en: "Pieces that stand on their own: bursts of colour, noise, streams.",
    },
    theme: { bg: "#f1ece3", fg: "#1a1410", accent: "#d8452b" },
    works: [
      { image: "assets/works/pastel-figure.jpg", title: { uk: "А що, якщо?", en: "What If?" }, medium: ACRYLIC_CANVAS, size: "", year: "2026", price: "", status: "available", text: "" },
      { image: "assets/works/red-sky.jpg", title: { uk: "Абсурд", en: "Absurdity" }, medium: ACRYLIC_CANVAS, size: "", year: "", price: "", status: "available",
        text: { uk: "Тривожна суперечність людського існування під час криз: хаос спалахує яскравими вибухами, а життя триває у сюрреалістичній буденності.",
                en: "The unsettling contradiction of human existence during crises: chaos unfolds in vivid bursts, yet life persists in surreal normality." } },
      { image: "assets/works/yellow-dots.jpg", title: { uk: "Останній день не Помпеї", en: "The Last Day Not Pompeii" }, medium: ACRYLIC_CANVAS, size: { uk: "110 × 75 см", en: "110 × 75 cm" }, year: "2020", price: "", status: "available",
        text: { uk: "Написана у 2020 році після вивчення історії Першої, Другої світових і Холодної воєн. Про відлуння конфліктів.",
                en: "Painted in 2020 after studying the history of the First, Second and Cold Wars. It reflects the echoes of conflict." } },
      { image: "assets/works/black-stream.jpg", title: { uk: "Потік", en: "Stream" }, medium: ACRYLIC_CANVAS, size: "", year: "", price: "", status: "available", text: "" },
    ],
  },
];

/* Виставки — від найновішої. image — картинка, що з’являється при наведенні.
   TODO: уточнити роки. */
window.EXHIBITIONS = [
  { date: "15.08 — 28.08.2026",
    title: { uk: "А що, якщо?", en: "What If?" },
    type: { uk: "Персональна виставка", en: "Solo exhibition" },
    venue: "BAK Art Gallery",
    place: { uk: "вул. Героїв УПА, 12, Львів", en: "12 Heroiv UPA St, Lviv" },
    note: { uk: "Кураторка — Марія Бак", en: "Curated by Mariia Bak" },
    image: "assets/works/pastel-figure.jpg" },
  { date: "15.05",
    title: { uk: "Дорога в Карпати", en: "Road to the Carpathians" },
    type: { uk: "Презентація виставки картин", en: "Exhibition opening" },
    venue: "KONTORA Art Hall",
    place: { uk: "вул. Шпитальна, 11, Львів", en: "11 Shpytalna St, Lviv" },
    note: "",
    image: "assets/works/carpathian-cutout.jpg" },
  { date: "18.03 — 07.04",
    title: { uk: "Геометрія саду", en: "Garden Geometry" },
    type: { uk: "Виставка", en: "Exhibition" },
    venue: { uk: "Центр сучасного мистецтва, Ратуша", en: "Centre for Contemporary Art, Town Hall" },
    place: { uk: "Івано-Франківськ", en: "Ivano-Frankivsk" },
    note: "",
    image: "assets/works/purple-trees.jpg" },
];

/* Біографія: quote — велика цитата, що «проявляється» при прокручуванні. */
window.ABOUT = {
  quote: {
    uk: "Я не прагну відтворювати світ таким, яким ми його бачимо. Мене більше цікавить те, що приховане за видимим: ідеї, питання, внутрішня напруга, відчуття, які важко сформулювати словами.",
    en: "I don’t try to reproduce the world as we see it. I’m more interested in what hides behind the visible: ideas, questions, inner tension, feelings that are hard to put into words.",
  },
  paragraphs: [
    { uk: "Саме тому кожна серія моїх робіт починається не з образу, а з думки.",
      en: "That is why each series of my work begins with a thought rather than an image." },
    { uk: "Я не прив’язую себе до однієї теми чи сюжету. Людина, природа, архітектура або космос — це різні способи говорити про одне й те саме: пошук сенсу, межі людського досвіду та наше прагнення зрозуміти світ трохи глибше.",
      en: "I don’t tie myself to a single theme or subject. People, nature, architecture or the cosmos are different ways of talking about the same thing: the search for meaning, the limits of human experience and our wish to understand the world a little more deeply." },
  ],
};

/* Тексти інтерфейсу */
window.UI = {
  uk: {
    logo: "ВС", skip: "Перейти до робіт", nav_works: "Роботи", nav_shows: "Виставки", nav_about: "Про", nav_contact: "Контакти",
    menu: "Меню", close: "Закрити", scroll: "Гортайте", works: "Роботи", shows: "Виставки",
    shows_title: "Де бачити<br>роботи наживо", about: "Про художника", contact: "Контакти",
    contact_1: "Напишіть", contact_2: "мені",
    contact_note: "Придбати роботу, замовити картину, запросити на виставку чи до співпраці.",
    to_top: "Нагору ↑", view: "Дивитись", enquire: "Запитати про роботу",
    medium: "Техніка", size: "Розмір", year: "Рік", price: "Ціна", on_request: "За запитом", sold: "продано", sold_cap: "Продано",
    open_work: "Відкрити роботу", prev: "Попередня робота", next: "Наступна робота",
    work: ["робота", "роботи", "робіт"], series: ["серія", "серії", "серій"], show: ["виставка", "виставки", "виставок"],
    page_title: "Віталій Свищ — художник",
    wall_open: "Стіна майстерні", wall_hint: "Тягніть, щоб роздивитись", drag: "Тягни",
  },
  en: {
    logo: "VS", skip: "Skip to works", nav_works: "Works", nav_shows: "Exhibitions", nav_about: "About", nav_contact: "Contact",
    menu: "Menu", close: "Close", scroll: "Scroll", works: "Works", shows: "Exhibitions",
    shows_title: "Where to see<br>the work in person", about: "About the artist", contact: "Contact",
    contact_1: "Get in", contact_2: "touch",
    contact_note: "Buy a work, commission a painting, invite to an exhibition or a collaboration.",
    to_top: "Back to top ↑", view: "View", enquire: "Enquire about this work",
    medium: "Medium", size: "Size", year: "Year", price: "Price", on_request: "On request", sold: "sold", sold_cap: "Sold",
    open_work: "Open work", prev: "Previous work", next: "Next work",
    work: ["work", "works", "works"], series: ["series", "series", "series"], show: ["exhibition", "exhibitions", "exhibitions"],
    page_title: "Vitaly Svishch — artist",
    wall_open: "Studio wall", wall_hint: "Drag to explore", drag: "Drag",
  },
};
