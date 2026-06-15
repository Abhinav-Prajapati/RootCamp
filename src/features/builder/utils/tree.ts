import type { ComponentState } from "../types";

// Recursive helper to find an array containing a specific id
export const findParentArray = (
  items: ComponentState[],
  id: string
): { array: ComponentState[]; index: number } | null => {
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.id === id) {
      return { array: items, index: i };
    }
    if (item.zones) {
      for (const key in item.zones) {
        const found = findParentArray(item.zones[key], id);
        if (found) return found;
      }
    }
  }
  return null;
};

// Helper to find a specific item by ID
export const findItem = (items: ComponentState[], id: string): ComponentState | null => {
  const result = findParentArray(items, id);
  if (result) {
    return result.array[result.index];
  }
  return null;
};

// Helper to find a target array by parentId and zone
export const findTargetArray = (
  items: ComponentState[],
  parentId: string | null,
  zone: string
): ComponentState[] | null => {
  if (parentId === null || parentId === "root") {
    return items;
  }
  const parentItem = findItem(items, parentId);
  if (parentItem) {
    if (!parentItem.zones) parentItem.zones = {};
    if (!parentItem.zones[zone]) parentItem.zones[zone] = [];
    return parentItem.zones[zone];
  }
  return null;
};
