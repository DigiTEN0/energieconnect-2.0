import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Zap, Send, CheckCircle, ArrowRight, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useDossiers } from "@/contexts/DossierContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const formSchema = z.object({
  naam: z.string().min(2, "Naam moet minimaal 2 karakters bevatten").max(100),
  email: z.string().email("Voer een geldig e-mailadres in").max(255),
  telefoon: z.string().min(10, "Voer een geldig telefoonnummer in").max(15),
  adres: z.string().min(5, "Voer een volledig adres in").max(255),
  postcode: z.string().regex(/^[1-9][0-9]{3}\s?[a-zA-Z]{2}$/, "Voer een geldige postcode in"),
  plaats: z.string().min(2, "Voer een plaatsnaam in").max(100),
  type: z.string().min(1, "Selecteer een type aanvraag"),
  opmerkingen: z.string().max(1000).optional(),
});

type FormData = z.infer<typeof formSchema>;

const aanvraagTypes = [
  { value: "Label C", label: "Energielabel C (kantoor)" },
  { value: "Label A", label: "Energielabel Woning" },
  { value: "Maatwerkadvies", label: "Maatwerkadvies" },
  { value: "BENG", label: "EPA-W Bouwbesluit" },
  { value: "Verduurzamingsadvies", label: "Verduurzamingsadvies" },
];

export default function PublicRequestForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showRegisterDialog, setShowRegisterDialog] = useState(false);
  const [password, setPassword] = useState("");
  const { addDossier } = useDossiers();
  const { register } = useAuth();
  const navigate = useNavigate();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      naam: "",
      email: "",
      telefoon: "",
      adres: "",
      postcode: "",
      plaats: "",
      type: "",
      opmerkingen: "",
    },
  });

  const onSubmit = (data: FormData) => {
    addDossier({
      naam: data.naam,
      email: data.email,
      telefoon: data.telefoon,
      adres: `${data.adres}, ${data.postcode} ${data.plaats}`,
      type: data.type as any,
      opmerkingen: data.opmerkingen,
    });
    setIsSubmitted(true);
    setShowRegisterDialog(true);
    toast.success("Uw aanvraag is succesvol verzonden!");
  };

  const handleRegisterAccount = () => {
    const data = form.getValues();
    if (!password) {
      toast.error("Voer een wachtwoord in");
      return;
    }
    register({
      naam: data.naam,
      email: data.email,
      password: password,
      role: "klant",
      locatie: data.adres
    }, true); 
    
    setShowRegisterDialog(false);
    toast.success("Account aangemaakt! U kunt nu inloggen.");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Zap className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg">EnergieLabel Professionals</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <h1 className="text-4xl font-bold mb-4">Vraag uw energielabel aan</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Ontvang binnen 24 uur een offerte op maat. Onze gecertificeerde adviseurs staan voor u klaar.
            </p>
          </div>

          <div className="bg-card rounded-2xl border border-border/50 shadow-lg p-8 animate-slide-up">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField control={form.control} name="naam" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Naam *</FormLabel>
                    <FormControl><Input placeholder="Volledige naam" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-mail *</FormLabel>
                      <FormControl><Input type="email" placeholder="uw@email.nl" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="telefoon" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefoon *</FormLabel>
                      <FormControl><Input type="tel" placeholder="06-12345678" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="adres" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adres *</FormLabel>
                    <FormControl><Input placeholder="Straat en huisnummer" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField control={form.control} name="postcode" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postcode *</FormLabel>
                      <FormControl><Input placeholder="1234 AB" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="plaats" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Plaats *</FormLabel>
                      <FormControl><Input placeholder="Amsterdam" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="type" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type aanvraag *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecteer type" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {aanvraagTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <Button type="submit" size="lg" className="w-full mt-6">
                  <Send className="w-4 h-4 mr-2" />
                  Aanvraag versturen
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </main>

      <Dialog open={showRegisterDialog} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md [&>button]:hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-primary" />
              Account aanmaken verplicht
            </DialogTitle>
            <DialogDescription>
              Uw aanvraag is opgeslagen. Om deze te kunnen volgen en documenten in te zien, moet u nu een wachtwoord instellen.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>E-mailadres</Label>
              <Input value={form.getValues("email")} disabled className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-password">Kies een wachtwoord</Label>
              <Input 
                id="reg-password" 
                type="password" 
                placeholder="Minimaal 6 tekens" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleRegisterAccount} className="w-full">
              Account aanmaken & Inloggen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}