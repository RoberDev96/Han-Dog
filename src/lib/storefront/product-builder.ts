import type { OptionGroup, OptionItem, Product, SelectedOption } from "@/types";

export type OptionSelection = Record<string, string[]>;

export function getSelectedItem(
  group: OptionGroup | undefined,
  selections: OptionSelection,
): OptionItem | null {
  if (!group) return null;
  const selectedId = selections[group.id]?.[0];
  return group.items.find((item) => item.id === selectedId) ?? null;
}

export function getSelectedItems(
  group: OptionGroup | undefined,
  selections: OptionSelection,
): OptionItem[] {
  if (!group) return [];
  const selectedIds = new Set(selections[group.id] ?? []);
  return group.items.filter((item) => selectedIds.has(item.id));
}

export function buildSelectedOptions(
  product: Product,
  selections: OptionSelection,
): SelectedOption[] {
  return product.optionGroups.flatMap((group) =>
    (selections[group.id] ?? []).flatMap((itemId) => {
      const item = group.items.find((option) => option.id === itemId);
      return item
        ? [
            {
              groupId: group.id,
              groupName: group.name,
              itemId: item.id,
              name: item.name,
              priceDelta: item.priceDelta,
            },
          ]
        : [];
    }),
  );
}

export function calculateProductPrice(
  basePrice: number,
  options: SelectedOption[],
) {
  return (
    basePrice + options.reduce((sum, option) => sum + option.priceDelta, 0)
  );
}

export function toggleGroupSelection(
  selections: OptionSelection,
  group: OptionGroup,
  itemId: string,
): OptionSelection {
  const currentItems = selections[group.id] ?? [];
  if (group.selectionType === "single") {
    return { ...selections, [group.id]: [itemId] };
  }
  if (currentItems.includes(itemId)) {
    return {
      ...selections,
      [group.id]: currentItems.filter((id) => id !== itemId),
    };
  }
  const nextItems =
    currentItems.length >= group.maxSelections
      ? currentItems.slice(1)
      : currentItems;
  return { ...selections, [group.id]: [...nextItems, itemId] };
}

export function canContinueSelection(
  group: OptionGroup | undefined,
  selectionCount: number,
  isFinalStep: boolean,
) {
  if (isFinalStep || !group) return true;
  const minimum = group.isRequired
    ? Math.max(group.minSelections, 1)
    : group.minSelections;
  return selectionCount >= minimum && selectionCount <= group.maxSelections;
}
