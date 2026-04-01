"use client"

import { useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Globe, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"

const WORLD_REGIONS = [
  { id: 'NAM', name: 'North America', score: 65, investment: 'High', color: 'bg-primary' },
  { id: 'EUR', name: 'Europe', score: 88, investment: 'Very High', color: 'bg-accent' },
  { id: 'AFR', name: 'Africa', score: 42, investment: 'Emerging', color: 'bg-primary/40' },
  { id: 'ASI', name: 'Asia', score: 55, investment: 'High', color: 'bg-primary/70' },
  { id: 'LAT', name: 'Latin America', score: 61, investment: 'Moderate', color: 'bg-primary/60' },
  { id: 'OCE', name: 'Oceania', score: 72, investment: 'Moderate', color: 'bg-accent/80' },
]

export function ClimateMap() {
  const [activeRegion, setActiveRegion] = useState(WORLD_REGIONS[1])

  return (
    <Card className="col-span-1 lg:col-span-2 border-white/5 bg-card/50 backdrop-blur-xl">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-xl font-headline flex items-center gap-2">
            <Globe className="w-5 h-5 text-accent" />
            Global Policy Impact Map
          </CardTitle>
          <p className="text-sm text-muted-foreground">Interactive heatmap of climate resilience and investment</p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className="w-3 h-3 rounded-sm bg-accent" /> High Compliance
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className="w-3 h-3 rounded-sm bg-primary/40" /> Developing
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-[2/1] bg-muted/20 rounded-xl overflow-hidden flex items-center justify-center">
          {/* Simplified World Map Mockup for MVP using custom SVG-like logic */}
          <div className="grid grid-cols-4 md:grid-cols-6 gap-4 p-8 w-full max-w-4xl opacity-80">
            {WORLD_REGIONS.map((region) => (
              <button
                key={region.id}
                onClick={() => setActiveRegion(region)}
                className={cn(
                  "relative group transition-all duration-500",
                  activeRegion.id === region.id ? "scale-110 z-10" : "hover:scale-105"
                )}
              >
                <div className={cn(
                  "w-full aspect-square rounded-2xl flex items-center justify-center transition-all",
                  region.color,
                  activeRegion.id === region.id ? "accent-glow ring-2 ring-white/20" : "opacity-40"
                )}>
                  <span className="font-headline text-2xl font-bold opacity-20">{region.id}</span>
                </div>
                <div className={cn(
                  "absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium transition-opacity",
                  activeRegion.id === region.id ? "opacity-100" : "opacity-0"
                )}>
                  {region.name}
                </div>
              </button>
            ))}
          </div>

          {/* Floating Detail Card */}
          <div className="absolute top-4 right-4 w-48 p-4 rounded-lg bg-background/80 backdrop-blur border border-white/10 shadow-2xl animate-in fade-in slide-in-from-right-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-3 h-3 text-accent" />
              <span className="text-xs font-bold uppercase tracking-tight">{activeRegion.name}</span>
            </div>
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                  <span>Policy Score</span>
                  <span className="text-accent">{activeRegion.score}%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-accent transition-all duration-1000" style={{ width: `${activeRegion.score}%` }} />
                </div>
              </div>
              <div className="pt-2 border-t border-white/5">
                <span className="text-[10px] text-muted-foreground block">Investment Index</span>
                <span className="text-xs font-medium text-primary">{activeRegion.investment} Potential</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}