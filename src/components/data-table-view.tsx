"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { TableData } from "@/types/document";

interface DataTableViewProps {
  tables: TableData[];
}

export function DataTableView({ tables }: DataTableViewProps) {
  if (tables.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No tables found on this page.</p>
    );
  }

  return (
    <div className="space-y-6">
      {tables.map((table, idx) => (
        <div key={idx} className="space-y-2">
          {table.title && (
            <h4 className="text-sm font-medium">{table.title}</h4>
          )}
          <div className="rounded-md border overflow-x-auto">
            <Table>
              {table.headers.length > 0 && (
                <TableHeader>
                  <TableRow>
                    {table.headers.map((h, i) => (
                      <TableHead key={i}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
              )}
              <TableBody>
                {table.rows.map((row, ri) => (
                  <TableRow key={ri}>
                    {row.map((cell, ci) => (
                      <TableCell key={ci}>{cell}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ))}
    </div>
  );
}
