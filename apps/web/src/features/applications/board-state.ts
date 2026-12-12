import type {
  ApplicationListItem,
  ApplicationStatus,
} from "@rolecoast/contracts";

export type BoardGroups = Record<ApplicationStatus, ApplicationListItem[]>;

export function groupApplicationsByStatus(
  items: ApplicationListItem[],
): BoardGroups {
  const groups: BoardGroups = {
    wishlist: [],
    applied: [],
    in_progress: [],
    assessment: [],
    first_interview: [],
    second_interview: [],
    last_interview: [],
    offer: [],
    selected: [],
    rejected: [],
    withdrawn: [],
    no_response: [],
  };

  for (const item of items) {
    groups[item.status].push(item);
  }

  return groups;
}

export function moveApplicationToStatus(
  items: ApplicationListItem[],
  id: string,
  status: ApplicationStatus,
): ApplicationListItem[] {
  const moving = items.find((item) => item.id === id);

  if (!moving || moving.status === status) return items;

  return [{ ...moving, status }, ...items.filter((item) => item.id !== id)];
}
