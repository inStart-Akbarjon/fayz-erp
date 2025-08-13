import React, { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowUpDown, Edit, MoreHorizontal, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import moment from "moment/moment";
import { useNavigate } from "react-router-dom";
import axios from "@/api/axiosInstance";
import { IconArrowRight, IconLock, IconTrash, IconTrendingUp, IconUser } from "@tabler/icons-react";

function formatDate(date) {
  if (!date) return "-";
  const formatted = moment(date).isValid()
    ? moment(date).format("DD-MM-YYYY")
    : "-";
  return formatted;
}

export default function SuppliersTable({ suppliers, loading, error, onEdit }) {
  const navigate = useNavigate();

  const openAgreements = (supplier) => {
    navigate(`/suppliers/${supplier._id}/agreements`);
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Имя
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2 ml-3">
            <IconUser className="w-4 h-4 mr-2 fill-primary rounded-full bg-primary/16 w-6 h-6 p-1" />
            <span>{row.getValue("name")}</span>
          </div>
        )
      },
      {
        accessorKey: "country",
        header: "Страна",
        cell: ({ row }) => row.getValue("country") || "-",
      },
      {
        accessorKey: "phone",
        header: "Телефон",
        cell: ({ row }) => row.getValue("phone") || "-",
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Дата добавления
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => {
          const dateValue = row.getValue("createdAt");
          const formatted = moment(dateValue).isValid()
          ? moment(dateValue).format("DD-MM-YYYY")
          : "-";
          return formatted;
        },
      },
      {
        id: "actions",
        header: "Поставки",
        cell: ({ row }) => (
          <Button variant="outline" className="h-8 cursor-pointer" onClick={() => openAgreements(row.original)}>
            <Truck className="h-4 w-4" /><IconArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ),
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate(`/suppliers/${row.original._id}/report`)}>
              <IconTrendingUp className="mr-2 h-4 w-4" /> Отчет по поставщику
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(row.original)}>
              <Edit className="mr-2 h-4 w-4" /> Изменить
            </DropdownMenuItem>
            <DropdownMenuItem  onClick={() => onDelete(row.original)}>
              <IconTrash className="mr-2 h-4 w-4 text-red-500" /> Удалить
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        ),
      },
    ],
    [onEdit, navigate]
  );

  const [sorting, setSorting] = useState([]);

  const table = useReactTable({
    data: suppliers,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
    onSortingChange: setSorting,
  });

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-8 w-full rounded" />
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ошибка</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }
  if (!suppliers.length) {
    return <div className="text-muted-foreground">Поставщиков пока нет</div>;
  }
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                Поставщиков пока нет
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
} 