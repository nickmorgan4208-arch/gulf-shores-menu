const fs = require('fs');

const v3 = JSON.parse(fs.readFileSync('menu-data.v3.json', 'utf8'));
const v4 = JSON.parse(fs.readFileSync('menu-data.json', 'utf8'));

const flatten = (menu) => Object.entries(menu).flatMap(([category, value]) =>
  value.sections.flatMap(section => section[1].map(item => ({ category, item })))
);

const oldItems = flatten(v3).map(({ category, item }) => ({ category, item: { name: item[0], description: item[1], price: item[2], tag: item[3] } }));
const newItems = Object.entries(v4.categories).flatMap(([category, value]) =>
  value.sections.flatMap(section => section.items.map(item => ({ category, item })))
);

if (oldItems.length !== 192 || newItems.length !== 192) {
  throw new Error(`Expected 192 items in both files; v3=${oldItems.length}, v4=${newItems.length}`);
}

const key = ({ category, item }) => `${category}\u0000${item.name}\u0000${item.price}\u0000${item.tag}`;
const expected = new Map(oldItems.map(entry => [key(entry), entry.item.description]));
const missing = newItems.filter(entry => !expected.has(key(entry)));
const wrongDescriptions = newItems.filter(entry => expected.has(key(entry)) && expected.get(key(entry)) !== entry.item.description);

if (missing.length || wrongDescriptions.length) {
  throw new Error(`Menu mismatch: missing=${missing.length}, wrongDescriptions=${wrongDescriptions.length}`);
}

console.log(`PASS menu verification: ${newItems.length} items; every name, price, tag, and description matches menu-data.v3.json`);
