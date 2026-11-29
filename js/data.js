/* ============================================================
   ВСІ ДАНІ САЙТУ — редагуйте тільки цей файл.
   Поле, яке не потрібне, можна видалити або залишити порожнім "" —
   тоді воно просто не показується.
   ============================================================ */

window.SITE = {
  name: "vitaly svishch",
  // Картина на головній (на весь екран). Краще горизонтальне фото, від 2000 px по ширині.
  homeImage: "assets/works/black-hole-hand.jpg",
  homeCaption: "Віталій Свищ — український художник, Львів",

  // Контакти: порожні рядки не показуються.
  contacts: {
    instagram: "https://instagram.com/assa_kussaartist",
    telegram: "",            // напр. "https://t.me/username"
    whatsapp: "",            // напр. "https://wa.me/380XXXXXXXXX"
    email: "",               // напр. "name@gmail.com"
  },
  // Куди веде кнопка «Запитати» біля картини
  enquireLink: "https://ig.me/m/assa_kussaartist",
};

/* Роботи. Порядок у списку = порядок на сайті.
   status: "available" (є в наявності), "sold" (продано), "" (не показувати)
   TODO: назви, розміри, роки й ціни — уточнити у Віталія. */
window.WORKS = [
  {
    image: "assets/works/black-hole-hand.jpg",
    title: "Чорна діра",
    series: "Синя серія",
    text: "Спроба зафіксувати чорну діру на полотні: прозора тканина, рука, що тягнеться до порожнечі.",
    size: "", medium: "акрил, полотно", year: "2026",
    price: "", status: "available",
  },
  {
    image: "assets/works/skeleton-rose.jpg",
    title: "Троянда",
    series: "Синя серія",
    text: "",
    size: "", medium: "акрил, полотно", year: "2026",
    price: "", status: "available",
  },
  {
    image: "assets/works/ghost-back.jpg",
    title: "Під покровом",
    series: "Синя серія",
    text: "",
    size: "", medium: "акрил, полотно", year: "2026",
    price: "", status: "available",
  },
  {
    image: "assets/works/ghost-standing.jpg",
    title: "Постать",
    series: "Синя серія",
    text: "",
    size: "", medium: "акрил, полотно", year: "2026",
    price: "", status: "available",
  },
  {
    image: "assets/works/ghost-kneeling.jpg",
    title: "Молитва",
    series: "Синя серія",
    text: "",
    size: "", medium: "акрил, полотно", year: "2026",
    price: "", status: "available",
  },
  {
    image: "assets/works/pastel-figure.jpg",
    title: "А що, якщо?",
    series: "Персональна виставка «А що, якщо?»",
    text: "",
    size: "", medium: "акрил, полотно", year: "2026",
    price: "", status: "available",
  },
  {
    image: "assets/works/red-sky.jpg",
    title: "Вибух",
    series: "",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/yellow-dots.jpg",
    title: "Жовтий шум",
    series: "",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/black-stream.jpg",
    title: "Потік",
    series: "",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/garden-legs.jpg",
    title: "Прогулянка",
    series: "Геометрія саду",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/walking-legs.jpg",
    title: "Крок",
    series: "Геометрія саду",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/skirt-legs.jpg",
    title: "Двоє",
    series: "Геометрія саду",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/flowers-feet.jpg",
    title: "Квіти",
    series: "Геометрія саду",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/purple-trees.jpg",
    title: "Дерева",
    series: "Геометрія саду",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/pink-garden.jpg",
    title: "Рожевий сад",
    series: "Геометрія саду",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/carpathian-cutout.jpg",
    title: "Дорога в Карпати",
    series: "Дорога в Карпати",
    text: "Рельєфна робота: вирізані з дерева шари гір, лісу й води.",
    size: "", medium: "акрил, дерево", year: "",
    price: "", status: "available",
  },
  {
    image: "assets/works/oil-pump.jpg",
    title: "Качалка",
    series: "Дорога в Карпати",
    text: "",
    size: "", medium: "акрил, полотно", year: "",
    price: "", status: "available",
  },
];

/* Виставки — від найновішої до найстарішої. TODO: уточнити роки. */
window.EXHIBITIONS = [
  {
    date: "15.08 — 28.08.2026",
    title: "А що, якщо?",
    type: "Персональна виставка",
    venue: "BAK Art Gallery",
    address: "вул. Героїв УПА, 12, Львів",
    note: "Кураторка — Марія Бак",
  },
  {
    date: "15.05",
    title: "Дорога в Карпати",
    type: "Презентація виставки картин",
    venue: "KONTORA Art Hall · Kontora Light",
    address: "вул. Шпитальна, 11, Львів",
    note: "",
  },
  {
    date: "18.03 — 07.04",
    title: "Геометрія саду",
    type: "Виставка",
    venue: "Центр сучасного мистецтва, Ратуша",
    address: "вул. Галицька, 4А, Івано-Франківськ",
    note: "",
  },
];
