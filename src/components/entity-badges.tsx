"use client";

import { Badge } from "@/components/ui/badge";
import type { Entity } from "@/types/document";

interface EntityBadgesProps {
  entities: Entity[];
}

const entityColors: Record<string, string> = {
  person: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  organization: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  date: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  location: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  number: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  other: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
};

export function EntityBadges({ entities }: EntityBadgesProps) {
  if (entities.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No entities identified on this page.
      </p>
    );
  }

  // Group by type
  const grouped = entities.reduce(
    (acc, entity) => {
      if (!acc[entity.type]) acc[entity.type] = [];
      acc[entity.type].push(entity);
      return acc;
    },
    {} as Record<string, Entity[]>
  );

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([type, items]) => (
        <div key={type}>
          <h4 className="mb-2 text-sm font-medium capitalize">{type}s</h4>
          <div className="flex flex-wrap gap-2">
            {items.map((entity, idx) => (
              <Badge
                key={idx}
                variant="outline"
                className={entityColors[type] ?? entityColors.other}
              >
                {entity.name}
              </Badge>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
