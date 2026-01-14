import { useState, useMemo } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { ActivityChart } from "@/components/dashboard/ActivityChart";
import { useAuth } from "@/contexts/AuthContext";
import { useDossiers } from "@/contexts/DossierContext";
import { ClipboardList, Clock, Users, Calendar, MapPin, User, MoreHorizontal, FileText, CheckCircle2, Upload, Trash2, UserX, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

function DossierList() {
  const { dossiers, updateDossierStatus, deleteDossier } = useDossiers();
  const { users } = useAuth();
  const [selectedDossierId, setSelectedDossierId] = useState<string | null>(null);
  const [appointmentData, setAppointmentData] = useState({
    datum: "",
    tijd: "",
    medewerker: "",
  });
  const [uploading, setUploading] = useState<string | null>(null);

  const handleStatusUpdate = (id: string, status: string) => {
    if (status === "Gepland") {
      setSelectedDossierId(id);
    } else {
      updateDossierStatus(id, status as any);
    }
  };

  const confirmAppointment = () => {
    if (selectedDossierId) {
      updateDossierStatus(selectedDossierId, "Gepland", appointmentData);
      setSelectedDossierId(null);
      setAppointmentData({ datum: "", tijd: "", medewerker: "" });
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>, dossierId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(dossierId);
    const reader = new FileReader();
    reader.onload = (event) => {
      const currentDossier = dossiers.find(d => d.id === dossierId);
      const updatedDocs = [...(currentDossier?.documenten || []), file.name];
      updateDossierStatus(dossierId, currentDossier?.status || "Nieuw", { documenten: updatedDocs });
      setUploading(null);
      toast.success("Bestand geüpload: " + file.name);
    };
    reader.readAsDataURL(file);
  };

  const removeDoc = (dossierId: string, docName: string) => {
    const currentDossier = dossiers.find(d => d.id === dossierId);
    const updatedDocs = (currentDossier?.documenten || []).filter(d => d !== docName);
    updateDossierStatus(dossierId, currentDossier?.status || "Nieuw", { documenten: updatedDocs });
    toast.info("Bestand verwijderd");
  };

  const columns = [
    { id: "Nieuw", title: "Nieuwe aanvraag", color: "bg-kanban-new" },
    { id: "In behandeling", title: "In behandeling", color: "bg-kanban-progress" },
    { id: "Gepland", title: "Afspraak gepland", color: "bg-kanban-scheduled" },
    { id: "Uitgevoerd", title: "Uitgevoerd", color: "bg-kanban-executed" },
    { id: "Afgerond", title: "Afgerond", color: "bg-kanban-completed" },
  ];

  const inspecteurs = users.filter(u => u.role === "inspecteur" && u.approved);

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <div key={column.id} className="kanban-column min-w-[300px]">
            <div className="flex items-center justify-between p-4 border-b border-border/50">
              <div className="flex items-center gap-2">
                <div className={cn("w-2.5 h-2.5 rounded-full", column.color)} />
                <h3 className="font-semibold text-foreground">{column.title}</h3>
                <span className="text-xs font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  {dossiers.filter(d => d.status === column.id).length}
                </span>
              </div>
            </div>

            <div className="flex-1 p-3 space-y-3 overflow-y-auto max-h-[calc(100vh-320px)]">
              {dossiers
                .filter(d => d.status === column.id)
                .map((dossier) => (
                  <div key={dossier.id} className="kanban-card group">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-medium text-foreground truncate">{dossier.naam}</h4>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            if (confirm("Weet u zeker dat u dit dossier wilt verwijderen?")) {
                              deleteDossier(dossier.id);
                              toast.success("Dossier verwijderd");
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleStatusUpdate(dossier.id, "In behandeling")}>Naar Behandeling</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusUpdate(dossier.id, "Gepland")}>Naar Gepland</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusUpdate(dossier.id, "Uitgevoerd")}>Naar Uitgevoerd</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusUpdate(dossier.id, "Afgerond")}>Naar Afgerond</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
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
                        {dossier.status === "Gepland" && dossier.datum && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground w-full mt-1">
                            <Calendar className="w-3 h-3" />
                            {dossier.datum} {dossier.tijd && `om ${dossier.tijd}`}
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 pt-3 border-t border-border/50">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Documenten</span>
                          <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{dossier.documenten?.length || 0}</span>
                        </div>
                        <div className="space-y-1">
                          {dossier.documenten?.map((doc: string, i: number) => (
                            <div key={i} className="flex items-center justify-between gap-2 p-1.5 bg-muted/30 rounded text-[11px] group/doc">
                              <span className="truncate flex-1">{doc}</span>
                              <button onClick={() => removeDoc(dossier.id, doc)} className="text-muted-foreground hover:text-destructive transition-colors">
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                          <div className="mt-2">
                            <Input 
                              type="file" 
                              id={`upload-${dossier.id}`} 
                              className="hidden" 
                              onChange={(e) => handleUpload(e, dossier.id)}
                            />
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="w-full h-7 text-[10px] gap-1.5 border border-dashed border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all"
                              onClick={() => document.getElementById(`upload-${dossier.id}`)?.click()}
                              disabled={uploading === dossier.id}
                            >
                              <Upload className="w-3 h-3" />
                              {uploading === dossier.id ? "Bezig..." : "Bestand toevoegen"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={!!selectedDossierId} onOpenChange={(open) => !open && setSelectedDossierId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Afspraak inplannen</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="date">Datum</Label>
              <Input
                id="date"
                type="date"
                value={appointmentData.datum}
                onChange={(e) => setAppointmentData({ ...appointmentData, datum: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Tijd</Label>
              <Input
                id="time"
                type="time"
                value={appointmentData.tijd}
                onChange={(e) => setAppointmentData({ ...appointmentData, tijd: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="medewerker">Medewerker (Inspecteur)</Label>
              <Select
                value={appointmentData.medewerker}
                onValueChange={(val) => setAppointmentData({ ...appointmentData, medewerker: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecteer een inspecteur" />
                </SelectTrigger>
                <SelectContent>
                  {inspecteurs.map((i) => (
                    <SelectItem key={i.id} value={i.naam}>{i.naam}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedDossierId(null)}>Annuleren</Button>
            <Button onClick={confirmAppointment}>Afspraak bevestigen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AdminDashboard() {
  const { users, approveUser, deleteUser, toggleUserStatus } = useAuth();
  const { dossiers } = useDossiers();
  const [period, setPeriod] = useState("maand");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  
  const pendingUsers = users.filter((u) => !u.approved && u.role !== 'klant');
  const activeEmployees = users.filter((u) => u.role !== 'klant');

  const filteredDossiers = useMemo(() => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const yesterday = new Date(now.setDate(now.getDate() - 1)).toISOString().split('T')[0];
    
    return dossiers.filter(d => {
      if (period === "dag") return d.datum === today;
      if (period === "gister") return d.datum === yesterday;
      if (period === "week") {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return new Date(d.datum) >= weekAgo;
      }
      if (period === "maand") {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return new Date(d.datum) >= monthAgo;
      }
      if (period === "custom" && customStart && customEnd) {
        return d.datum >= customStart && d.datum <= customEnd;
      }
      return true;
    });
  }, [dossiers, period, customStart, customEnd]);

  const stats = useMemo(() => {
    return {
      totaal: filteredDossiers.length,
      nieuw: filteredDossiers.filter(d => d.status === "Nieuw").length,
      afgerond: filteredDossiers.filter(d => d.status === "Afgerond").length,
      gepland: filteredDossiers.filter(d => d.status === "Gepland").length,
    };
  }, [filteredDossiers]);

  const employeePerformance = useMemo(() => {
    const inspectors = users.filter(u => u.role === 'inspecteur');
    return inspectors.map(insp => {
      const inspDossiers = dossiers.filter(d => d.medewerker === insp.naam);
      return {
        naam: insp.naam,
        totaal: inspDossiers.length,
        afgerond: inspDossiers.filter(d => d.status === 'Afgerond').length,
        gepland: inspDossiers.filter(d => d.status === 'Gepland').length,
      };
    }).sort((a, b) => b.afgerond - a.afgerond);
  }, [users, dossiers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Admin Dashboard</h2>
        <div className="flex flex-wrap items-center gap-2">
          {period === "custom" && (
            <div className="flex items-center gap-2 mr-2">
              <Input type="date" className="w-[140px] h-9" value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
              <span className="text-muted-foreground">-</span>
              <Input type="date" className="w-[140px] h-9" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
            </div>
          )}
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Periode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dag">Vandaag</SelectItem>
              <SelectItem value="gister">Gisteren</SelectItem>
              <SelectItem value="week">Laatste 7 dagen</SelectItem>
              <SelectItem value="maand">Laatste 30 dagen</SelectItem>
              <SelectItem value="custom">Aangepast...</SelectItem>
              <SelectItem value="alle">Alle tijd</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Dossiers in Periode" value={stats.totaal.toString()} icon={<ClipboardList className="w-5 h-5" />} variant="primary" />
        <MetricCard title="Nieuwe Aanvragen" value={stats.nieuw.toString()} icon={<Clock className="w-5 h-5" />} variant="warning" />
        <MetricCard title="In Planning" value={stats.gepland.toString()} icon={<Calendar className="w-5 h-5" />} variant="info" />
        <MetricCard title="Afgerond" value={stats.afgerond.toString()} icon={<CheckCircle2 className="w-5 h-5" />} variant="success" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-xl border border-border/50 p-6">
            <h3 className="font-semibold mb-4">Activiteit overzicht (Echte data)</h3>
            <ActivityChart dossiers={filteredDossiers} />
          </div>
          
          <div className="bg-card rounded-xl border border-border/50 p-6">
            <h3 className="font-semibold mb-4">Prestaties Inspecteurs</h3>
            <div className="space-y-4">
              {employeePerformance.map((insp, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                      {insp.naam.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{insp.naam}</p>
                      <p className="text-[10px] text-muted-foreground">{insp.totaal} dossiers totaal</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <p className="text-xs font-bold text-success">{insp.afgerond}</p>
                      <p className="text-[9px] text-muted-foreground uppercase">Afgerond</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-info">{insp.gepland}</p>
                      <p className="text-[9px] text-muted-foreground uppercase">Gepland</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-card rounded-xl border border-border/50 p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Users className="w-4 h-4" />
              Gebruikers Beheer
            </h3>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {activeEmployees.map((u) => (
                <div key={u.id} className="p-3 rounded-lg bg-muted/30 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{u.naam}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{u.role} - {u.email}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className={cn("h-7 w-7", u.approved ? "text-warning" : "text-success")}
                        onClick={() => toggleUserStatus(u.id)}
                        title={u.approved ? "Deactiveren" : "Activeren"}
                      >
                        {u.approved ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                      </Button>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="h-7 w-7 text-destructive hover:bg-destructive/10"
                        onClick={() => {
                          if (confirm("Gebruiker definitief verwijderen?")) {
                            deleteUser(u.id);
                            toast.success("Gebruiker verwijderd");
                          }
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InspecteurDashboard() {
  const { dossiers, updateDossierStatus } = useDossiers();
  const { user } = useAuth();
  const [selectedDossier, setSelectedDossier] = useState<any>(null);
  const [note, setNote] = useState("");
  const [uploading, setUploading] = useState<string | null>(null);

  const myDossiers = dossiers.filter(d => d.medewerker === user?.naam);

  const handleAddNote = () => {
    if (selectedDossier && note.trim()) {
      updateDossierStatus(selectedDossier.id, selectedDossier.status, { 
        opmerkingen: selectedDossier.opmerkingen ? `${selectedDossier.opmerkingen}\n${note}` : note 
      });
      setNote("");
      setSelectedDossier(null);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>, dossierId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(dossierId);
    const reader = new FileReader();
    reader.onload = (event) => {
      const currentDossier = dossiers.find(d => d.id === dossierId);
      const updatedDocs = [...(currentDossier?.documenten || []), file.name];
      updateDossierStatus(dossierId, currentDossier?.status || "Nieuw", { documenten: updatedDocs });
      setUploading(null);
      toast.success("Bestand geüpload: " + file.name);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="Mijn Dossiers"
          value={myDossiers.length.toString()}
          icon={<ClipboardList className="w-5 h-5" />}
          variant="primary"
        />
        <MetricCard
          title="Vandaag gepland"
          value={myDossiers.filter(d => d.status === "Gepland").length.toString()}
          icon={<Calendar className="w-5 h-5" />}
          variant="info"
        />
        <MetricCard
          title="Afgerond"
          value={myDossiers.filter(d => d.status === "Afgerond").length.toString()}
          icon={<CheckCircle2 className="w-5 h-5" />}
          variant="success"
        />
      </div>

      <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
        <div className="p-4 border-b border-border/50 bg-muted/30">
          <h3 className="font-semibold">Mijn Werkvoorraad</h3>
        </div>
        <div className="divide-y divide-border/50">
          {myDossiers.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">Geen dossiers toegewezen.</div>
          ) : (
            myDossiers.map(dossier => (
              <div key={dossier.id} className="p-4 hover:bg-muted/10 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "w-2 h-2 rounded-full",
                      dossier.status === "Gepland" ? "bg-info" : "bg-warning"
                    )} />
                    <h4 className="font-medium">{dossier.naam}</h4>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedDossier(dossier)}>Notitie toevoegen</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateDossierStatus(dossier.id, "Uitgevoerd")}>Markeer als Uitgevoerd</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateDossierStatus(dossier.id, "Afgerond")}>Markeer als Afgerond</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="grid sm:grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {dossier.adres}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {dossier.datum} {dossier.tijd && `om ${dossier.tijd}`}
                  </div>
                </div>
                
                <div className="mt-4 flex flex-wrap gap-2">
                  <input 
                    type="file" 
                    id={`upload-insp-${dossier.id}`} 
                    className="hidden" 
                    onChange={(e) => handleUpload(e, dossier.id)}
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-[10px] gap-1.5"
                    onClick={() => document.getElementById(`upload-insp-${dossier.id}`)?.click()}
                    disabled={uploading === dossier.id}
                  >
                    <Upload className="w-3 h-3" />
                    Upload bewijs
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 text-[10px] gap-1.5"
                    onClick={() => setSelectedDossier(dossier)}
                  >
                    <FileText className="w-3 h-3" />
                    Notitie
                  </Button>
                </div>

                {dossier.documenten && dossier.documenten.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {dossier.documenten.map((doc: string, i: number) => (
                      <span key={i} className="text-[10px] bg-muted px-2 py-0.5 rounded border border-border/50">
                        {doc}
                      </span>
                    ))}
                  </div>
                )}

                {dossier.opmerkingen && (
                  <div className="mt-3 p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground whitespace-pre-line">
                    {dossier.opmerkingen}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={!!selectedDossier} onOpenChange={(open) => !open && setSelectedDossier(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Notitie toevoegen</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="note">Notitie</Label>
            <Textarea
              id="note"
              placeholder="Typ hier uw opmerkingen over dit dossier..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-2"
              rows={5}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedDossier(null)}>Annuleren</Button>
            <Button onClick={handleAddNote}>Opslaan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SupportDashboard() {
  const { dossiers } = useDossiers();
  
  const stats = {
    open: dossiers.filter(d => d.status !== "Afgerond").length,
    nieuw: dossiers.filter(d => d.status === "Nieuw").length,
    vandaag: dossiers.filter(d => d.status === "Gepland").length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="Open Dossiers"
          value={stats.open.toString()}
          icon={<ClipboardList className="w-5 h-5" />}
          variant="primary"
        />
        <MetricCard
          title="Nieuwe Aanvragen"
          value={stats.nieuw.toString()}
          icon={<Clock className="w-5 h-5" />}
          variant="warning"
        />
        <MetricCard
          title="Afspraken Vandaag"
          value={stats.vandaag.toString()}
          icon={<Calendar className="w-5 h-5" />}
          variant="info"
        />
      </div>
      
      <div className="bg-card rounded-xl border border-border/50 p-6">
        <h3 className="font-semibold mb-4">Snelle Acties</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button variant="outline" className="h-20 flex-col gap-2">
            <Users className="w-5 h-5" />
            Nieuwe Aanvraag
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2">
            <Calendar className="w-5 h-5" />
            Planning Bekijken
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2">
            <FileText className="w-5 h-5" />
            Documenten Check
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2">
            <Clock className="w-5 h-5" />
            Herinneringen
          </Button>
        </div>
      </div>
    </div>
  );
}

function KlantDashboard() {
  const { dossiers } = useDossiers();
  const { user } = useAuth();
  const myDossiers = dossiers.filter(d => d.email === user?.email);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricCard
          title="Mijn Aanvragen"
          value={myDossiers.length.toString()}
          icon={<ClipboardList className="w-5 h-5" />}
          variant="primary"
        />
        <MetricCard
          title="Laatste Update"
          value={myDossiers[0]?.status || "Geen"}
          icon={<Clock className="w-5 h-5" />}
          variant="info"
        />
      </div>
      
      <div className="bg-card rounded-xl border border-border/50 p-6">
        <h3 className="font-semibold mb-4 text-lg">Mijn Dossiers</h3>
        {myDossiers.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">U heeft nog geen aanvragen lopen.</p>
            <Button variant="link" className="mt-2">Start een nieuwe aanvraag</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {myDossiers.map(dossier => (
              <div key={dossier.id} className="p-4 rounded-xl border border-border/50 bg-muted/10">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">{dossier.naam}</h4>
                  <span className={cn(
                    "status-badge",
                    dossier.status === "Nieuw" && "status-new",
                    dossier.status === "In behandeling" && "status-progress",
                    dossier.status === "Gepland" && "status-scheduled",
                    dossier.status === "Uitgevoerd" && "status-executed",
                    dossier.status === "Afgerond" && "status-completed"
                  )}>
                    {dossier.status}
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {dossier.adres}
                  </div>
                  {dossier.datum && (
                    <div className="flex items-center gap-2 text-accent font-medium">
                      <Calendar className="w-4 h-4" />
                      Afspraak op {dossier.datum} {dossier.tijd && `om ${dossier.tijd}`}
                    </div>
                  )}
                </div>
                {dossier.documenten && dossier.documenten.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-2">Gekoppelde Documenten</p>
                    <div className="flex flex-wrap gap-2">
                      {dossier.documenten.map((doc: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 px-2 py-1 bg-background rounded border border-border/50 text-[11px]">
                          <FileText className="w-3 h-3 text-primary" />
                          {doc}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DossierPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Dossier Beheer</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">Filter</Button>
          <Button size="sm">Nieuw Dossier</Button>
        </div>
      </div>
      <DossierList />
    </div>
  );
}

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const subtitles: Record<string, string> = {
    admin: "Systeemoverzicht en KPI monitoring",
    inspecteur: "Dagplanning en dossier afhandeling",
    support: "Operationeel beheer en klantcontact",
    klant: "Status van uw energielabel aanvragen",
  };

  const renderContent = () => {
    if (location.pathname === "/dossiers") {
      return <DossierPage />;
    }
    
    if (location.pathname === "/medewerkers" && user?.role === "admin") {
      return <div className="p-8 text-center text-muted-foreground">Medewerkers Beheer (Binnenkort beschikbaar)</div>;
    }

    if (user?.role === "admin") return <AdminDashboard />;
    if (user?.role === "inspecteur") return <InspecteurDashboard />;
    if (user?.role === "support") return <SupportDashboard />;
    if (user?.role === "klant") return <KlantDashboard />;
    return null;
  };

  return (
    <DashboardLayout
      title={location.pathname === "/dashboard" ? `Welkom, ${user?.naam.split(" ")[0]}` : ""}
      subtitle={location.pathname === "/dashboard" && user ? subtitles[user.role] : ""}
    >
      <div className="animate-fade-in">
        {renderContent()}
      </div>
    </DashboardLayout>
  );
}

function InspecteurDashboard() {
  const { dossiers, updateDossierStatus } = useDossiers();
  const { user } = useAuth();
  const [selectedDossier, setSelectedDossier] = useState<any>(null);
  const [note, setNote] = useState("");
  const [uploading, setUploading] = useState<string | null>(null);

  const myDossiers = dossiers.filter(d => d.medewerker === user?.naam);

  const handleAddNote = () => {
    if (selectedDossier && note.trim()) {
      updateDossierStatus(selectedDossier.id, selectedDossier.status, { 
        opmerkingen: selectedDossier.opmerkingen ? `${selectedDossier.opmerkingen}\n${note}` : note 
      });
      setNote("");
      setSelectedDossier(null);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>, dossierId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(dossierId);
    const reader = new FileReader();
    reader.onload = (event) => {
      const currentDossier = dossiers.find(d => d.id === dossierId);
      const updatedDocs = [...(currentDossier?.documenten || []), file.name];
      updateDossierStatus(dossierId, currentDossier?.status || "Nieuw", { documenten: updatedDocs });
      setUploading(null);
      toast.success("Bestand geüpload: " + file.name);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="Mijn Dossiers"
          value={myDossiers.length.toString()}
          icon={<ClipboardList className="w-5 h-5" />}
          variant="primary"
        />
        <MetricCard
          title="Vandaag gepland"
          value={myDossiers.filter(d => d.status === "Gepland").length.toString()}
          icon={<Calendar className="w-5 h-5" />}
          variant="info"
        />
        <MetricCard
          title="Afgerond"
          value={myDossiers.filter(d => d.status === "Afgerond").length.toString()}
          icon={<CheckCircle2 className="w-5 h-5" />}
          variant="success"
        />
      </div>

      <div className="bg-card rounded-xl border border-border/50 overflow-hidden">
        <div className="p-4 border-b border-border/50 bg-muted/30">
          <h3 className="font-semibold">Mijn Werkvoorraad</h3>
        </div>
        <div className="divide-y divide-border/50">
          {myDossiers.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">Geen dossiers toegewezen.</div>
          ) : (
            myDossiers.map(dossier => (
              <div key={dossier.id} className="p-4 hover:bg-muted/10 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "w-2 h-2 rounded-full",
                      dossier.status === "Gepland" ? "bg-info" : "bg-warning"
                    )} />
                    <h4 className="font-medium">{dossier.naam}</h4>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedDossier(dossier)}>Notitie toevoegen</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateDossierStatus(dossier.id, "Uitgevoerd")}>Markeer als Uitgevoerd</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateDossierStatus(dossier.id, "Afgerond")}>Markeer als Afgerond</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="grid sm:grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {dossier.adres}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {dossier.datum} {dossier.tijd && `om ${dossier.tijd}`}
                  </div>
                </div>
                
                <div className="mt-4 flex flex-wrap gap-2">
                  <Input 
                    type="file" 
                    id={`upload-insp-${dossier.id}`} 
                    className="hidden" 
                    onChange={(e) => handleUpload(e, dossier.id)}
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-7 text-[10px] gap-1.5"
                    onClick={() => document.getElementById(`upload-insp-${dossier.id}`)?.click()}
                    disabled={uploading === dossier.id}
                  >
                    <Upload className="w-3 h-3" />
                    Upload bewijs
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-7 text-[10px] gap-1.5"
                    onClick={() => setSelectedDossier(dossier)}
                  >
                    <FileText className="w-3 h-3" />
                    Notitie
                  </Button>
                </div>

                {dossier.documenten && dossier.documenten.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {dossier.documenten.map((doc: string, i: number) => (
                      <span key={i} className="text-[10px] bg-muted px-2 py-0.5 rounded border border-border/50">
                        {doc}
                      </span>
                    ))}
                  </div>
                )}

                {dossier.opmerkingen && (
                  <div className="mt-3 p-3 rounded-lg bg-muted/50 text-xs text-muted-foreground whitespace-pre-line">
                    {dossier.opmerkingen}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={!!selectedDossier} onOpenChange={(open) => !open && setSelectedDossier(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Notitie toevoegen</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="note">Notitie</Label>
            <Textarea
              id="note"
              placeholder="Typ hier uw opmerkingen over dit dossier..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-2"
              rows={5}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedDossier(null)}>Annuleren</Button>
            <Button onClick={handleAddNote}>Opslaan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SupportDashboard() {
  const { dossiers } = useDossiers();
  
  const stats = {
    open: dossiers.filter(d => d.status !== "Afgerond").length,
    nieuw: dossiers.filter(d => d.status === "Nieuw").length,
    vandaag: dossiers.filter(d => d.status === "Gepland").length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          title="Open Dossiers"
          value={stats.open.toString()}
          icon={<ClipboardList className="w-5 h-5" />}
          variant="primary"
        />
        <MetricCard
          title="Nieuwe Aanvragen"
          value={stats.nieuw.toString()}
          icon={<Clock className="w-5 h-5" />}
          variant="warning"
        />
        <MetricCard
          title="Afspraken Vandaag"
          value={stats.vandaag.toString()}
          icon={<Calendar className="w-5 h-5" />}
          variant="info"
        />
      </div>
      
      <div className="bg-card rounded-xl border border-border/50 p-6">
        <h3 className="font-semibold mb-4">Snelle Acties</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button variant="outline" className="h-20 flex-col gap-2">
            <Users className="w-5 h-5" />
            Nieuwe Aanvraag
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2">
            <Calendar className="w-5 h-5" />
            Planning Bekijken
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2">
            <FileText className="w-5 h-5" />
            Documenten Check
          </Button>
          <Button variant="outline" className="h-20 flex-col gap-2">
            <Clock className="w-5 h-5" />
            Herinneringen
          </Button>
        </div>
      </div>
    </div>
  );
}

function KlantDashboard() {
  const { dossiers } = useDossiers();
  const { user } = useAuth();
  const myDossiers = dossiers.filter(d => d.email === user?.email);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <MetricCard
          title="Mijn Aanvragen"
          value={myDossiers.length.toString()}
          icon={<ClipboardList className="w-5 h-5" />}
          variant="primary"
        />
        <MetricCard
          title="Laatste Update"
          value={myDossiers[0]?.status || "Geen"}
          icon={<Clock className="w-5 h-5" />}
          variant="info"
        />
      </div>
      
      <div className="bg-card rounded-xl border border-border/50 p-6">
        <h3 className="font-semibold mb-4 text-lg">Mijn Dossiers</h3>
        {myDossiers.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">U heeft nog geen aanvragen lopen.</p>
            <Button variant="link" className="mt-2">Start een nieuwe aanvraag</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {myDossiers.map(dossier => (
              <div key={dossier.id} className="p-4 rounded-xl border border-border/50 bg-muted/10">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">{dossier.naam}</h4>
                  <span className={cn(
                    "status-badge",
                    dossier.status === "Nieuw" && "status-new",
                    dossier.status === "In behandeling" && "status-progress",
                    dossier.status === "Gepland" && "status-scheduled",
                    dossier.status === "Uitgevoerd" && "status-executed",
                    dossier.status === "Afgerond" && "status-completed"
                  )}>
                    {dossier.status}
                  </span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {dossier.adres}
                  </div>
                  {dossier.datum && (
                    <div className="flex items-center gap-2 text-accent font-medium">
                      <Calendar className="w-4 h-4" />
                      Afspraak op {dossier.datum} {dossier.tijd && `om ${dossier.tijd}`}
                    </div>
                  )}
                </div>
                {dossier.documenten && dossier.documenten.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border/50">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-2">Gekoppelde Documenten</p>
                    <div className="flex flex-wrap gap-2">
                      {dossier.documenten.map((doc: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 px-2 py-1 bg-background rounded border border-border/50 text-[11px]">
                          <FileText className="w-3 h-3 text-primary" />
                          {doc}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DossierPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Dossier Beheer</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">Filter</Button>
          <Button size="sm">Nieuw Dossier</Button>
        </div>
      </div>
      <DossierList />
    </div>
  );
}

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const subtitles: Record<string, string> = {
    admin: "Systeemoverzicht en KPI monitoring",
    inspecteur: "Dagplanning en dossier afhandeling",
    support: "Operationeel beheer en klantcontact",
    klant: "Status van uw energielabel aanvragen",
  };

  const renderContent = () => {
    if (location.pathname === "/dossiers") {
      return <DossierPage />;
    }
    
    if (location.pathname === "/medewerkers" && user?.role === "admin") {
      return <div className="p-8 text-center text-muted-foreground">Medewerkers Beheer (Binnenkort beschikbaar)</div>;
    }

    if (user?.role === "admin") return <AdminDashboard />;
    if (user?.role === "inspecteur") return <InspecteurDashboard />;
    if (user?.role === "support") return <SupportDashboard />;
    if (user?.role === "klant") return <KlantDashboard />;
    return null;
  };

  return (
    <DashboardLayout
      title={location.pathname === "/dashboard" ? `Welkom, ${user?.naam.split(" ")[0]}` : ""}
      subtitle={location.pathname === "/dashboard" && user ? subtitles[user.role] : ""}
    >
      <div className="animate-fade-in">
        {renderContent()}
      </div>
    </DashboardLayout>
  );
}