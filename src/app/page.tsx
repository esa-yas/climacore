"use client"

import { useState, useEffect } from "react"
import { StatCard } from "@/components/dashboard/stat-card"
import { ClimateMap } from "@/components/dashboard/climate-map"
import { ComparisonChart } from "@/components/dashboard/comparison-chart"
import { ProjectSuggestions } from "@/components/dashboard/project-suggestions"
import { 
  Activity, 
  BarChart3, 
  Leaf, 
  LayoutDashboard, 
  Globe2, 
  PieChart, 
  ShieldCheck,
  Zap,
  DollarSign,
  Loader2
} from "lucide-react"
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { INDICATORS, DEMO_COUNTRIES } from "@/lib/climate-api"

export default function ClimateDashboard() {
  const [selectedCountry, setSelectedCountry] = useState(DEMO_COUNTRIES[0])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true)
      try {
        const response = await fetch(`/api/climate-data?countries=${selectedCountry.code}`)
        // Note: For cleaner architecture, we fetch from a combined endpoint or multiple
        const res = await fetch(`https://api.data360.worldbank.org/v1/data?indicatorIds=${Object.values(INDICATORS).join(',')}&countryIds=${selectedCountry.code}`)
        const json = await res.json()
        
        const latest = {} as any
        json.data.forEach((item: any) => {
          const obs = item.observations?.filter((o: any) => o.value !== null).sort((a: any, b: any) => b.year - a.year)[0]
          latest[item.indicatorId] = obs?.value || 0
        })

        setStats({
          co2: latest[INDICATORS.CO2_EMISSIONS],
          renewable: latest[INDICATORS.RENEWABLE_ENERGY],
          investment: latest[INDICATORS.TOTAL_INVESTMENT],
          gdp: latest[INDICATORS.GDP_PER_CAPITA]
        })
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboardData()
  }, [selectedCountry])

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-[#161B1D]">
        <Sidebar className="border-r border-white/5 bg-black/20 backdrop-blur-3xl">
          <SidebarHeader className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center accent-glow">
                <Globe2 className="w-6 h-6 text-black" />
              </div>
              <span className="font-headline font-bold text-lg tracking-tight">CLIMA<span className="text-accent">CORE</span></span>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-4">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive tooltip="Overview" className="h-12">
                  <LayoutDashboard className="w-5 h-5" />
                  <span>Overview</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {DEMO_COUNTRIES.map((c) => (
                <SidebarMenuItem key={c.code}>
                  <SidebarMenuButton 
                    onClick={() => setSelectedCountry(c)}
                    isActive={selectedCountry.code === c.code}
                    className="h-10"
                  >
                    <Globe2 className="w-4 h-4 opacity-50" />
                    <span>{c.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-card/20 backdrop-blur-md sticky top-0 z-50">
            <div className="flex items-center gap-6">
              <h1 className="text-2xl font-headline font-bold">
                {selectedCountry.name} <span className="text-muted-foreground font-light text-sm ml-2">Analytics</span>
              </h1>
            </div>
            <div className="flex items-center gap-4">
              {loading && <Loader2 className="w-4 h-4 animate-spin text-accent" />}
              <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 text-xs">
                Export Data
              </Button>
            </div>
          </header>

          <div className="p-8 max-w-[1600px] mx-auto space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard 
                title="CO₂ Intensity" 
                value={stats ? `${stats.co2.toFixed(1)} t` : "..."} 
                subtext="Metric tons per capita" 
                icon={BarChart3}
                loading={loading}
              />
              <StatCard 
                title="Renewable Share" 
                value={stats ? `${stats.renewable.toFixed(1)}%` : "..."} 
                subtext="Final energy consumption" 
                trend={stats?.renewable > 20 ? "up" : "down"}
                icon={Zap}
                loading={loading}
              />
              <StatCard 
                title="GDP per Capita" 
                value={stats ? `$${(stats.gdp / 1000).toFixed(1)}k` : "..."} 
                subtext="Current USD" 
                icon={DollarSign}
                loading={loading}
              />
              <StatCard 
                title="Policy Resilience" 
                value={stats ? `${Math.round(stats.renewable * 0.8)}/100` : "..."} 
                subtext="Calculated compliance" 
                icon={ShieldCheck}
                loading={loading}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ClimateMap onCountrySelect={(c: any) => setSelectedCountry(c)} />
              <ComparisonChart selectedCountry={selectedCountry.code} />
            </div>

            <div className="bg-card/30 rounded-3xl p-8 border border-white/5 cinematic-glow">
              <ProjectSuggestions 
                countryCode={selectedCountry.code} 
                countryName={selectedCountry.name}
                context={{
                  renewableShare: stats?.renewable,
                  co2Emissions: stats?.co2
                }}
              />
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}
