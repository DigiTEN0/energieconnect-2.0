import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useMemo } from "react";
import { Dossier } from "@/contexts/DossierContext";

interface Props {
  dossiers: Dossier[];
}

export function ActivityChart({ dossiers }: Props) {
  const chartData = useMemo(() => {
    // Groepeer dossiers per dag voor de laatste 7 dagen
    const days = ["Zo", "Ma", "Di", "Wo", "Do", "Vr", "Za"];
    const data: any[] = [];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayName = days[d.getDay()];
      const isoDate = d.toISOString().split('T')[0];
      
      const count = dossiers.filter(dos => dos.datum === isoDate).length;
      const completed = dossiers.filter(dos => dos.datum === isoDate && dos.status === 'Afgerond').length;
      
      data.push({
        name: dayName,
        aanvragen: count,
        afgerond: completed
      });
    }
    return data;
  }, [dossiers]);

  return (
    <div className="h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorAanvragen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorAfgerond" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--background))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
            }}
          />
          <Area
            type="monotone"
            dataKey="aanvragen"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorAanvragen)"
          />
          <Area
            type="monotone"
            dataKey="afgerond"
            stroke="hsl(var(--success))"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorAfgerond)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}