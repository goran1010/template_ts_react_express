// the item after current, wrapping around to the first
function nextInCycle<Item>(
  items: readonly [Item, ...Item[]],
  current: Item,
): Item {
  return items[(items.indexOf(current) + 1) % items.length] ?? items[0];
}

export { nextInCycle };
