// Общая поисковая лексика каталога и поиска в шапке.
const storeSearch = (() => {
  const synonyms = [
    [/^подставк|^ножк|^основани/, "подставка"],
    [/^хво[яиюей]|^игол|^веточ/, "хвоя"],
    [/^лит(ая|ой|ую|ые|ых|ое|ого|ым|ом|ыми)$|^лить[её]/, "литая"],
    [/^тип[а-я]*$|^материал/, "тип"],
    [/^пластик/, "пластик"], [/^металл/, "металл"],
    [/^заснежен|^сне[гж]/, "снег"], [/^гирлянд|^подсвет|^огн|^огон|^led$/, "свет"]
  ];
  function words(text) {
    return (text.toLowerCase().replaceAll("ё","е").match(/[а-яa-z]+|\d+/g) || [])
      .filter(w => !["с","см","и","у","в","для","по"].includes(w))
      .map(w => synonyms.find(([pattern]) => pattern.test(w))?.[1] || w);
  }
  function matches(text, query) {
    const tokens = words(text);
    const wanted = words(query);
    return wanted.length > 0 && wanted.every(w => tokens.some(t => /^\d+$/.test(w) ? t === w : t.startsWith(w)));
  }
  function modelText(model) {
    if (model.category) return [model.title, model.label, accessoryCategories[model.category]].join(" ");
    const features = [model.title, model.material, "тип хвои ёлка",
      model.snow ? "со снегом" : "", model.led ? "с подсветкой LED" : "",
      model.variants.filter(v => v.available).map(v => v.height).join(" ")];
    if (model.standMaterial) features.push(model.standMaterial, "подставка ножки основание");
    if (model.standPhoto) features.push("фото подставки");
    return features.join(" ");
  }
  return {matches, modelText};
})();
