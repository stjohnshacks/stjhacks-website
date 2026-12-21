"use client"

import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
  type FilterFn,
  type SortFn,
} from "@tanstack/react-table"
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, Columns3Icon, SearchIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo } from "react"

import { STATUS_BADGE } from "@/components/hacker-dashboard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { registration } from "@/lib/content"
import type { ApplicationListItem, ReviewStatus } from "@/lib/server/admin-applications"
import { cn } from "@/lib/utils"

// The admin applications table, with TanStack Table (v9): sort by any column,
// search (name, email, school), filter by status with counts, show or hide
// columns, and page through 25 / 50 / 100 at a time. Clicking a row opens the
// application. All in the browser: a few hundred rows are loaded at once.

type Row = ApplicationListItem

/** The status tabs, in order. "submitted" shows as "To review". */
const STATUSES: ReviewStatus[] = ["submitted", "accepted", "waitlisted", "rejected", "withdrawn"]
const statusLabel = (status: ReviewStatus) => (status === "submitted" ? "To review" : registration.statuses[status].label)

/** Search across name, email and school, whatever columns are showing. */
const searchFilter: FilterFn<typeof features, Row> = (row, _columnId, value) => {
  const needle = String(value ?? "").trim().toLowerCase()
  if (!needle) return true
  const { name, email, school } = row.original
  return [name, email, school].some((field) => field.toLowerCase().includes(needle))
}

/** Status filter: exactly that status (or everything, when empty). */
const statusFilter: FilterFn<typeof features, Row> = (row, columnId, value) => !value || row.getValue(columnId) === value

/** Status sorts in tab order (To review first), not alphabetically. */
const statusSort: SortFn<typeof features, Row> = (a, b, columnId) =>
  STATUSES.indexOf(a.getValue(columnId) as ReviewStatus) - STATUSES.indexOf(b.getValue(columnId) as ReviewStatus)

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  columnVisibilityFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
})

const helper = createColumnHelper<typeof features, Row>()

const columns = helper.columns([
  helper.accessor("name", {
    header: "Name",
    sortFn: "text",
    enableHiding: false,
    cell: ({ row }) => (
      <div>
        <Link
          href={`/admin/applications/${row.original.id}`}
          className="font-semibold hover:text-primary"
          // The whole row opens it too; don't open it twice.
          onClick={(event) => event.stopPropagation()}
        >
          {row.original.name}
        </Link>
        <div className="text-xs text-muted-foreground">{row.original.email}</div>
      </div>
    ),
  }),
  helper.accessor("school", { header: "School", sortFn: "text", cell: ({ getValue }) => getValue() || "—" }),
  helper.accessor("levelOfStudy", {
    header: "Level of study",
    sortFn: "text",
    cell: ({ getValue }) => <span className="text-muted-foreground">{getValue() || "—"}</span>,
  }),
  helper.accessor("submittedAt", {
    header: "Submitted",
    // ISO dates sort correctly as text; blanks go last.
    sortFn: "text",
    sortUndefined: "last",
    cell: ({ getValue }) => {
      const value = getValue()
      return <span className="whitespace-nowrap text-muted-foreground">{value ? shortDate(value) : "—"}</span>
    },
  }),
  helper.accessor("status", {
    header: "Status",
    sortFn: statusSort,
    filterFn: statusFilter,
    cell: ({ getValue }) => {
      const status = getValue()
      return (
        <Badge variant="outline" className={cn("px-2 py-0.5", STATUS_BADGE[status])}>
          {statusLabel(status)}
        </Badge>
      )
    },
  }),
  helper.accessor("decidedByName", {
    header: "Decided by",
    sortFn: "text",
    sortUndefined: "last",
    cell: ({ getValue }) => <span className="text-muted-foreground">{getValue() ?? "—"}</span>,
  }),
  helper.accessor("hasResume", {
    header: "Resume",
    enableSorting: false,
    cell: ({ getValue }) =>
      getValue() ? <CheckIcon className="size-4 text-primary" aria-label="Uploaded" /> : <span className="text-muted-foreground">—</span>,
  }),
])

export function ApplicationsTable({ data }: { data: Row[] }) {
  const router = useRouter()
  const table = useTable({
    features,
    columns,
    data,
    getRowId: (row) => row.id,
    globalFilterFn: searchFilter,
    initialState: {
      sorting: [{ id: "submittedAt", desc: false }],
      pagination: { pageIndex: 0, pageSize: 25 },
    },
  })

  // Counts for the tabs: every application, whatever the search says.
  const counts = useMemo(() => {
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<ReviewStatus, number>
    for (const row of data) byStatus[row.status] += 1
    return byStatus
  }, [data])

  const status = (table.state.columnFilters.find((f) => f.id === "status")?.value as ReviewStatus | undefined) ?? null
  const setStatus = (next: ReviewStatus | null) =>
    table.setColumnFilters((filters) => [...filters.filter((f) => f.id !== "status"), ...(next ? [{ id: "status", value: next }] : [])])

  const { pageIndex, pageSize } = table.state.pagination
  const matching = table.getPrePaginatedRowModel().rows.length
  const rows = table.getRowModel().rows
  const tabs: { label: string; status: ReviewStatus | null; count: number }[] = [
    { label: "All", status: null, count: data.length },
    ...STATUSES.map((s) => ({ label: statusLabel(s), status: s, count: counts[s] })),
  ]

  return (
    <div className="flex flex-col gap-4">
      {/* Status tabs, with counts. */}
      <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = tab.status === status
          return (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatus(tab.status)}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
                active ? "border-primary bg-primary text-primary-foreground" : "border-input hover:bg-input/30",
              )}
            >
              {tab.label}
              <span className={cn("tabular-nums", active ? "text-white/85" : "text-muted-foreground")}>{tab.count}</span>
            </button>
          )
        })}
      </div>

      {/* Search, and which columns show. */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-md">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={String(table.state.globalFilter ?? "")}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            placeholder="Search by name, email or school"
            aria-label="Search applications"
            className="h-9 pl-8"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" className="h-9 sm:ml-auto" />}>
            <Columns3Icon aria-hidden="true" />
            Columns
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel>Show columns</DropdownMenuLabel>
            {table
              .getAllLeafColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onCheckedChange={(checked) => column.toggleVisibility(checked)}
                >
                  {typeof column.columnDef.header === "string" ? column.columnDef.header : column.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* The table. */}
      <div className="overflow-x-auto rounded-xl border border-input">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="border-b border-input text-xs text-muted-foreground uppercase">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted()
                  const canSort = header.column.getCanSort()
                  return (
                    <th
                      key={header.id}
                      className="px-4 py-3 font-semibold"
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn("inline-flex items-center gap-1 uppercase hover:text-foreground", sorted && "text-foreground")}
                        >
                          <table.FlexRender header={header} />
                          {sorted === "asc" ? (
                            <ArrowUpIcon className="size-3.5" aria-hidden="true" />
                          ) : sorted === "desc" ? (
                            <ArrowDownIcon className="size-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowUpDownIcon className="size-3.5 opacity-40" aria-hidden="true" />
                          )}
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => router.push(`/admin/applications/${row.original.id}`)}
                className="cursor-pointer border-b border-input/60 last:border-0 hover:bg-input/20"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={table.getVisibleLeafColumns().length} className="px-4 py-10 text-center text-muted-foreground">
                  {data.length === 0 ? "No applications have been submitted yet." : "Nothing matches that."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Paging. */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <p className="tabular-nums">
          {matching === 0
            ? "0 applications"
            : `${pageIndex * pageSize + 1}–${Math.min((pageIndex + 1) * pageSize, matching)} of ${matching}`}
        </p>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2">
            Rows per page
            <select
              value={pageSize}
              onChange={(event) => table.setPageSize(Number(event.target.value))}
              className="h-8 rounded-lg border border-input bg-background px-2 text-foreground"
            >
              {[25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <Button variant="outline" size="icon-sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Previous page">
            <ChevronLeftIcon aria-hidden="true" />
          </Button>
          <span className="tabular-nums">
            {matching === 0 ? 0 : pageIndex + 1} / {table.getPageCount()}
          </span>
          <Button variant="outline" size="icon-sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Next page">
            <ChevronRightIcon aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  )
}

/** "Mar 3", in New York time. */
function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" })
}
