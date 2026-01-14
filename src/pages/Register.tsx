import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Zap, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { toast } from "sonner";

export default function Register() {
  const [formData, setFormData] = useState({
    naam: "",
    email: "",
    password: "",
    role: "inspecteur" as UserRole,
    locatie: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Alleen inspecteur en support via dit formulier, klant gaat via aanvraagformulier
      register(formData);
      setIsSubmitted(true);
      toast.success("Registratie succesvol verzonden");
    } catch (error: any) {
      toast.error("Registratie mislukt");
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center space-y-6 animate-fade-in">
          <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto">
            <Check className="w-10 h-10 text-success" />
          </div>
          <h2 className="text-3xl font-bold">Registratie Voltooid</h2>
          <p className="text-muted-foreground">
            Bedankt voor uw registratie. Een administrator zal uw account beoordelen. 
            U ontvangt bericht zodra uw account is goedgekeurd.
          </p>
          <Button asChild className="w-full">
            <Link to="/login">Terug naar inloggen</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-accent/5 flex">
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/80" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-primary-foreground">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-xl">EnergieLabel</span>
              <p className="text-primary-foreground/70 text-sm">CRM Portaal</p>
            </div>
          </div>
          <div className="space-y-6">
            <h1 className="text-4xl font-bold leading-tight">Word onderdeel van ons team</h1>
            <p className="text-primary-foreground/80 text-lg">
              Meld u aan als inspecteur of support medewerker.
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold">Medewerker Registratie</h2>
            <p className="text-muted-foreground mt-2">Vul uw gegevens in voor uw medewerkersaccount</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="naam">Volledige Naam</Label>
              <Input
                id="naam"
                value={formData.naam}
                onChange={(e) => setFormData({ ...formData, naam: e.target.value })}
                placeholder="Jan de Vries"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-mailadres</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="jan@voorbeeld.nl"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Wachtwoord</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Rol</Label>
              <Select
                value={formData.role}
                onValueChange={(value: UserRole) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Kies een rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inspecteur">Inspecteur</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="locatie">Locatie (Regio/Stad)</Label>
              <Input
                id="locatie"
                value={formData.locatie}
                onChange={(e) => setFormData({ ...formData, locatie: e.target.value })}
                placeholder="Bijv. Amsterdam"
                required={formData.role === "inspecteur"}
              />
              <p className="text-[10px] text-muted-foreground">
                Voor inspecteurs essentieel voor automatische koppeling aan dossiers.
              </p>
            </div>

            <Button type="submit" className="w-full">Registreren</Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Heeft u al een account?{" "}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Log hier in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}