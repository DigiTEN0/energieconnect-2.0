import { Link } from "react-router-dom";
import { Zap, ArrowRight, Users, ClipboardList, BarChart3, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: ClipboardList,
    title: "Dossier Management",
    description: "Beheer al uw energielabel aanvragen met een overzichtelijk Kanban-bord.",
  },
  {
    icon: Users,
    title: "Team Samenwerking",
    description: "Wijs dossiers toe aan medewerkers en volg de voortgang in real-time.",
  },
  {
    icon: BarChart3,
    title: "KPI Dashboard",
    description: "Inzicht in prestaties met uitgebreide rapportages en grafieken.",
  },
  {
    icon: Shield,
    title: "Veilig Klantenportaal",
    description: "Klanten kunnen hun dossiers inzien en documenten downloaden.",
  },
];

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
      {/* Navigation */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
                <Zap className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-foreground text-lg">EnergieLabel</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/aanvraag">
                <Button variant="ghost">Aanvraag indienen</Button>
              </Link>
              <Link to="/login">
                <Button>
                  Inloggen
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6 animate-fade-in">
            <Zap className="w-4 h-4" />
            Professioneel CRM voor energielabel bedrijven
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-6 animate-slide-up">
            Beheer uw energielabel
            <br />
            <span className="text-accent">dossiers efficiënt</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up">
            Van aanvraag tot oplevering — één platform voor al uw energielabel werkzaamheden. 
            Inclusief planning, klantcommunicatie en rapportages.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up">
            <Link to="/aanvraag">
              <Button size="xl" variant="accent">
                Energielabel aanvragen
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="xl" variant="outline">
                Naar het dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Alles wat u nodig heeft
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Een compleet platform voor het beheren van energielabel aanvragen en uw team.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-card rounded-xl p-6 border border-border/50 shadow-sm hover:shadow-md transition-shadow duration-200"
              >
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-primary rounded-2xl p-12 text-primary-foreground">
            <h2 className="text-3xl font-bold mb-4">
              Klaar om te beginnen?
            </h2>
            <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
              Vraag vandaag nog uw energielabel aan of neem contact op voor meer informatie over ons CRM-systeem.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/aanvraag">
                <Button size="lg" variant="secondary">
                  Aanvraag indienen
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                  Inloggen
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">EnergieLabel</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 EnergieLabel Professionals. Alle rechten voorbehouden.
          </p>
        </div>
      </footer>
    </div>
  );
}
