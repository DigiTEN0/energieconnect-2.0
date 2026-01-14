import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Calendar,
  MapPin,
  User,
  MoreHorizontal,
  Plus,
  GripVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Dossier {
  id: string;
  naam: string;
  adres: string;
  type: string;
  medewerker?: string;
  datum?: string;
}

interface Column {
  id: string;
  title: string;
  color: string;
  items: Dossier[];
}

const initialColumns: Column[] = [
  {
    id: "nieuw",
    title: "Nieuwe aanvraag",
    color: "bg-kanban-new",
    items: [
      { id: "1", naam: "Familie Jansen", adres: "Kerkstraat 12, Amsterdam", type: "Label C" },
      { id: "2", naam: "Bakkerij de Zon", adres: "Marktplein 8, Rotterdam", type: "Maatwerkadvies" },
    ],
  },
  {
    id: "behandeling",
    title: "In behandeling",
    color: "bg-kanban-progress",
    items: [
      { id: "3", naam: "Van der Berg BV", adres: "Industrieweg 45, Utrecht", type: "Label C", medewerker: "Pieter K." },
    ],
  },
  {
    id: "gepland",
    title: "Afspraak gepland",
    color: "bg-kanban-scheduled",
    items: [
      { id: "4", naam: "Appartement Centrum", adres: "Hoofdstraat 100, Den Haag", type: "Label C", medewerker: "Lisa M.", datum: "15 jan 2026, 10:00" },
    ],
  },
  {
    id: "uitgevoerd",
    title: "Uitgevoerd",
    color: "bg-kanban-executed",
    items: [
      { id: "5", naam: "Woonhuis Oost", adres: "Oosterpark 22, Eindhoven", type: "Maatwerkadvies", medewerker: "Pieter K." },
    ],
  },
  {
    id: "afgerond",
    title: "Afgerond",
    color: "bg-kanban-completed",
    items: [
      { id: "6", naam: "Restaurant 't Hoekje", adres: "Stationsweg 3, Groningen", type: "Label C", medewerker: "Lisa M." },
    ],
  },
];

function KanbanCard({ dossier }: { dossier: Dossier }) {
  return (
    <div className="kanban-card group">
      <div className="flex items-start gap-2">
        <GripVertical className="w-4 h-4 text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-medium text-foreground truncate">{dossier.naam}</h4>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Bekijk details</DropdownMenuItem>
                <DropdownMenuItem>Bewerk dossier</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">Verwijderen</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div className="mt-2 space-y-1.5">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="w-3.5 h-3.5" />
              <span className="truncate">{dossier.adres}</span>
            </div>
            
            <div className="flex items-center gap-2 flex-wrap">
              <span className="status-badge status-new">{dossier.type}</span>
              
              {dossier.medewerker && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <User className="w-3 h-3" />
                  {dossier.medewerker}
                </div>
              )}
              
              {dossier.datum && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="w-3 h-3" />
                  {dossier.datum}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function KanbanBoard() {
  const [columns] = useState<Column[]>(initialColumns);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map((column) => (
        <div key={column.id} className="kanban-column">
          {/* Column Header */}
          <div className="flex items-center justify-between p-4 border-b border-border/50">
            <div className="flex items-center gap-2">
              <div className={cn("w-2.5 h-2.5 rounded-full", column.color)} />
              <h3 className="font-semibold text-foreground">{column.title}</h3>
              <span className="text-xs font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                {column.items.length}
              </span>
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {/* Column Content */}
          <div className="flex-1 p-3 space-y-3 overflow-y-auto max-h-[calc(100vh-320px)]">
            {column.items.map((dossier) => (
              <KanbanCard key={dossier.id} dossier={dossier} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
