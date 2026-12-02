const accessoryCategories = {garlands:"Гирлянды", wreaths:"Венки", ornaments:"Ёлочные украшения", figures:"Фигурки и декор"};
const accessories = [
  {
    "id": "dew",
    "title": "Гирлянда «Роса»",
    "category": "garlands",
    "label": "10 м · без пульта",
    "price": 120,
    "image": "images/accessories/dew.webp",
    "source": "https://elki-palki.pro/assets/products/7aa56ed6f7a34186408ef0a6.webp"
  },
  {
    "id": "stars",
    "title": "Гирлянда «Звёзды»",
    "category": "garlands",
    "label": "3 м · 12 звёзд",
    "price": 350,
    "image": "images/accessories/stars.webp",
    "source": "https://elki-palki.pro/assets/products/468fe349d6e66b11d358bbd2.webp"
  },
  {
    "id": "wreath-pvc",
    "title": "Венок с хвоей ПВХ",
    "category": "wreaths",
    "label": "Плёночная хвоя · Беларусь",
    "price": 300,
    "image": "images/accessories/wreath-pvc.webp",
    "source": "https://elki-palki.pro/assets/products/3e67dad82dc8528eac628ce0.webp"
  },
  {
    "id": "wreath-cast",
    "title": "Литой хвойный венок",
    "category": "wreaths",
    "label": "Литая хвоя · Беларусь",
    "price": 400,
    "image": "images/accessories/wreath-cast.webp",
    "source": "https://elki-palki.pro/assets/products/4a5565cb375bf9980bcb364e.webp"
  },
  {
    "id": "baubles",
    "title": "Набор ёлочных шаров",
    "category": "ornaments",
    "label": "24 шара в наборе",
    "price": 250,
    "image": "images/accessories/baubles.webp",
    "source": "https://elki-palki.pro/assets/products/2337b4287a9f77da8b648fbf.webp"
  },
  {
    "id": "gingerbread",
    "title": "Ёлочная игрушка «Пряник»",
    "category": "ornaments",
    "label": "1 украшение",
    "price": 60,
    "image": "images/accessories/gingerbread.webp",
    "source": "https://elki-palki.pro/assets/products/caa04e4c95b3567b8170acb7.webp"
  },
  {
    "id": "gnome",
    "title": "Новогодний гном",
    "category": "figures",
    "label": "Высота 47 см",
    "price": 800,
    "image": "images/accessories/gnome.webp",
    "source": "https://elki-palki.pro/assets/products/605faa7c3a3d7d13e4881db7.webp"
  },
  {
    "id": "deer",
    "title": "Фигурка оленя",
    "category": "figures",
    "label": "Высота 48 см",
    "price": 1500,
    "image": "images/accessories/deer.webp",
    "source": "https://elki-palki.pro/assets/products/a18a439ccd78bef7d72c10ca.webp"
  }
];
const catalogProducts = [...shopProducts, ...accessories];
