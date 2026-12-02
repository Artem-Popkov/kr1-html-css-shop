// ПР15: данные магазина. Сначала data.js, затем ui.js и main.js.
const shopProducts = [
  {
    id: "vanessa",
    standMaterial: "Металлическая",
    standPhoto: "images/trees/details/vanessa-stand.webp",
    title: "Ванесса голубая",
    material: "Литая",
    snow: false,
    led: false,
    description: "Голубовато-бирюзовые ветви сразу выделяются на светлом фоне. У этой «Ванессы» полностью литая хвоя.",
    source:
      "https://elki-palki.pro/assets/products/1d384cc8072d6ddf12b13dfd-480.webp",
    variants: [
      {
        height: 150,
        price: 3900,
        diameter: 90,
        available: true,
      },
      {
        height: 180,
        price: 6100,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 8400,
        diameter: 126,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 3900,
  },
  {
    id: "sofia",
    standMaterial: "Металлическая",
    standPhoto: "images/trees/details/sofia-stand.webp",
    title: "София",
    material: "Литая",
    snow: false,
    led: false,
    description:
      "Полностью литая ёлка с плотными ярусами и приглушённым зелёным оттенком. Если хочется густой кроны, но без искусственного снега, начните с этой модели.",
    source:
      "https://elki-palki.pro/assets/products/55cee7f1b32d67d55d692dda-480.webp",
    variants: [
      {
        height: 150,
        price: 5900,
        diameter: 90,
        available: true,
      },
      {
        height: 180,
        price: 8100,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 10400,
        diameter: 126,
        available: true,
      },
      {
        height: 230,
        price: 11900,
        diameter: 138,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 5900,
  },
  {
    id: "yarkaya",
    standPhoto: "images/trees/details/yarkaya-base.webp",
    title: "Яркая",
    material: "Литая + ПВХ",
    snow: false,
    led: false,
    description:
      "Светлые зелёные кончики заметно выделяются на фоне более тёмных ветвей. Хвоя комбинированная, из литых веток и ПВХ. На крупном плане хорошо виден переход оттенков.",
    source:
      "https://elki-palki.pro/assets/products/1ee6ba234d3e8013bd52bec3-480.webp",
    variants: [
      {
        height: 180,
        price: 6900,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 9100,
        diameter: 126,
        available: true,
      },
      {
        height: 240,
        price: 11400,
        diameter: 144,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 6900,
  },
  {
    id: "elegant",
    standPhoto: "images/trees/details/elegant-base.webp",
    title: "Элегантная",
    material: "Литая + ПВХ",
    snow: false,
    led: false,
    description:
      "Тёмно-зелёная ёлка с широкими нижними ярусами и комбинированной хвоей. У варианта высотой 210 см крона занимает около 126 см в ширину. Этот размер подойдёт, если вокруг ёлки достаточно свободного места.",
    source:
      "https://elki-palki.pro/assets/products/665e87f24de296f3afe9add2-480.webp",
    variants: [
      {
        height: 150,
        price: 5500,
        diameter: 90,
        available: true,
      },
      {
        height: 180,
        price: 7700,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 10000,
        diameter: 126,
        available: true,
      },
      {
        height: 240,
        price: 12300,
        diameter: 144,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 10,
    price: 5500,
  },
  {
    id: "slim",
    standPhoto: "images/trees/details/slim-base.webp",
    title: "Стройная",
    material: "Литая + ПВХ",
    snow: false,
    led: false,
    description:
      "Узкие ярусы вытягивают силуэт вверх, поэтому ёлку проще поставить в угол. При высоте 210 см диаметр около 92 см. В кроне сочетаются литые ветки и ПВХ.",
    source:
      "https://elki-palki.pro/assets/products/8649551e90cd79eb7e67f896-480.webp",
    variants: [
      {
        height: 150,
        price: 4900,
        diameter: 66,
        available: true,
      },
      {
        height: 180,
        price: 7100,
        diameter: 79,
        available: true,
      },
      {
        height: 210,
        price: 9400,
        diameter: 92,
        available: true,
      },
      {
        height: 240,
        price: 11700,
        diameter: 106,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 4900,
  },
  {
    id: "glow",
    title: "Сияние LED",
    material: "Литая",
    snow: false,
    led: true,
    description:
      "Густая зелёная крона с полностью литой хвоей и встроенными огнями. Подойдёт, если хочется начать с уже подсвеченной ёлки и добавить свои игрушки.",
    source:
      "https://elki-palki.pro/assets/products/6def5ccf721e48110a8531a0-480.webp",
    variants: [
      {
        height: 150,
        price: 9900,
        diameter: 90,
        available: true,
      },
      {
        height: 180,
        price: 12100,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 14400,
        diameter: 126,
        available: true,
      },
      {
        height: 240,
        price: 16700,
        diameter: 144,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 9900,
  },
  {
    id: "classic",
    standPhoto: "images/trees/details/classic-base.webp",
    title: "Классическая",
    material: "Литая",
    snow: false,
    led: false,
    description:
      "Ровный конус с ярусами, которые постепенно расширяются к основанию. Полностью литая зелёная хвоя и понятный силуэт для тех, кто ищет традиционную ёлку под свою гирлянду.",
    source:
      "https://elki-palki.pro/assets/products/b27259c5682746fc2ca167ef-480.webp",
    variants: [
      {
        height: 120,
        price: 6500,
        diameter: 72,
        available: true,
      },
      {
        height: 150,
        price: 8700,
        diameter: 90,
        available: true,
      },
      {
        height: 180,
        price: 11000,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 13300,
        diameter: 126,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 6500,
  },
  {
    id: "blue",
    title: "Голубая хвоя",
    material: "Литая",
    snow: false,
    led: false,
    description:
      "У этой полностью литой модели холодный голубовато-зелёный оттенок. На фотографии хвои крупным планом видно, что цвет дают сами иголки, без белого снежного покрытия.",
    source:
      "https://elki-palki.pro/assets/products/f30f68fbea806ed260af58e4-480.webp",
    variants: [
      {
        height: 120,
        price: 4500,
        diameter: 72,
        available: true,
      },
      {
        height: 150,
        price: 6700,
        diameter: 90,
        available: true,
      },
      {
        height: 180,
        price: 9000,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 11300,
        diameter: 126,
        available: true,
      },
      {
        height: 240,
        price: 13500,
        diameter: 144,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 4500,
  },
  {
    id: "taiga",
    standPhoto: "images/trees/details/taiga-base.webp",
    title: "Таёжная",
    material: "Литая",
    snow: false,
    led: false,
    description:
      "Широкие нижние ветви и более свободные промежутки между ярусами делают силуэт менее правильным и похожим на лесную ель. Хвоя полностью литая.",
    source:
      "https://elki-palki.pro/assets/products/b34ea01b17ce06d46ef03664-480.webp",
    variants: [
      {
        height: 150,
        price: 7500,
        diameter: 90,
        available: true,
      },
      {
        height: 180,
        price: 9700,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 12000,
        diameter: 126,
        available: true,
      },
      {
        height: 240,
        price: 14300,
        diameter: 144,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 7500,
  },
  {
    id: "snow",
    title: "Заснеженная",
    material: "Литая",
    snow: true,
    led: false,
    description:
      "Белое покрытие заметно осветляет крону, а под ним на крупном плане видны зелёные литые веточки. Хороший вариант для тех, кто хочет снежный вид и собирается использовать свою гирлянду.",
    source:
      "https://elki-palki.pro/assets/products/33bbc0fb15aa759686d68c85-480.webp",
    variants: [
      {
        height: 150,
        price: 11500,
        diameter: 90,
        available: true,
      },
      {
        height: 180,
        price: 13700,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 16000,
        diameter: 126,
        available: true,
      },
      {
        height: 240,
        price: 18300,
        diameter: 144,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 5,
    price: 11500,
  },
  {
    id: "frost",
    title: "Иней",
    material: "Литая",
    snow: true,
    led: false,
    description: "Густые заснеженные ветви образуют плотные ярусы. На крупном плане видно белое покрытие и тёмные участки хвои между ветками. Хвоя полностью литая.",
    source:
      "https://elki-palki.pro/assets/products/9621e790dd8b0a475accc5b6-480.webp",
    variants: [
      {
        height: 180,
        price: 13900,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 16100,
        diameter: 126,
        available: true,
      },
      {
        height: 240,
        price: 18400,
        diameter: 144,
        available: true,
      },
      {
        height: 270,
        price: 20700,
        diameter: 162,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 13900,
  },
  {
    id: "snowlight",
    title: "Заснеженная LED",
    material: "Литая",
    snow: true,
    led: true,
    description:
      "На заснеженных литых ветках видны тёплые точки встроенной подсветки. Выбирайте эту модель, если хочется совместить светлую крону и готовые огни.",
    source:
      "https://elki-palki.pro/assets/products/79589146a4db48835db9fb61-480.webp",
    variants: [
      {
        height: 180,
        price: 16500,
        diameter: 108,
        available: true,
      },
      {
        height: 210,
        price: 18700,
        diameter: 126,
        available: true,
      },
    ],
    isAvailable: true,
    discountPercent: 0,
    price: 16500,
  },
];

// Один объект для наглядной демонстрации типов и функций.
const demoProduct = shopProducts.find((product) => product.id === "elegant");
