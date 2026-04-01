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
  DollarSign
} from "lucide-react"
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function ClimateDashboard() {
  const [selectedCountry, setSelectedCountry] = useState({ code: 'USA', name: 'United States' })

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-[#161B1D]">
        {/* Cinematic Sidebar */}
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
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Global Map" className="h-12">
                  <Activity className="w-5 h-5" />
                  <span>Analytics</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Investment" className="h-12">
                  <DollarSign className="w-5 h-5" />
                  <span>Finance</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Policy" className="h-12">
                  <ShieldCheck className="w-5 h-5" />
                  <span>Policy</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <div className="mt-auto p-6">
            <div className="p-4 rounded-xl bg-accent/5 border border-accent/10">
              <p className="text-[10px] uppercase font-bold text-accent mb-2">Climate Status</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                <span className="text-xs font-medium">Critical Threshold: 1.5°C</span>
              </div>
            </div>
          </div>
        </Sidebar>

        <main className="flex-1 overflow-y-auto custom-scrollbar">
          {/* Header */}
          <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-card/20 backdrop-blur-md sticky top-0 z-50">
            <div className="flex items-center gap-6">
              <h1 className="text-2xl font-headline font-bold">Climate Analytics <span className="text-muted-foreground font-light">v1.2</span></h1>
              <Tabs defaultValue="global" className="hidden md:block">
                <TabsList className="bg-white/5 border-white/5">
                  <TabsTrigger value="global">Global View</TabsTrigger>
                  <TabsTrigger value="regional">Regional</TabsTrigger>
                  <TabsTrigger value="local">Specific Countries</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 text-xs">
                Export Report
              </Button>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-accent to-primary p-[1px]">
                <div className="w-full h-full rounded-full bg-[#161B1D] flex items-center justify-center">
                  <span className="text-xs font-bold">JD</span>
                </div>
              </div>
            </div>
          </header>

          <div className="p-8 max-w-[1600px] mx-auto space-y-8">
            {/* Top Row: KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard 
                title="Global CO₂ Intensity" 
                value="4.4 t" 
                subtext="Per capita avg" 
                trend="down"
                icon={BarChart3}
              />
              <StatCard 
                title="Renewable Share" 
                value="28.4%" 
                subtext="+2.4% from 2023" 
                trend="up"
                icon={Zap}
              />
              <StatCard 
                title="Climate Investment" 
                value="$1.2T" 
                subtext="Committed annually" 
                trend="up"
                icon={DollarSign}
              />
              <StatCard 
                title="Policy Score" 
                value="72/100" 
                subtext="Avg compliance" 
                icon={ShieldCheck}
              />
            </div>

            {/* Middle Row: Map & Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ClimateMap />
              <ComparisonChart />
            </div>

            {/* Bottom Row: AI Suggestions */}
            <div className="bg-card/30 rounded-3xl p-8 border border-white/5 cinematic-glow">
              <ProjectSuggestions countryCode={selectedCountry.code} countryName={selectedCountry.name} />
            </div>

            {/* Quick Actions / Heatmap Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 p-6 rounded-2xl border border-white/5 bg-card/40">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-headline font-bold text-lg">Top Investment Opportunities</h3>
                  <Button variant="link" className="text-accent text-xs">View All Sectors</Button>
                </div>
                <div className="space-y-4">
                  {[
                    { sector: 'Offshore Wind', region: 'North Sea', growth: '+15.2%', impact: 'High' },
                    { sector: 'Agroforestry', region: 'Sub-Saharan Africa', growth: '+8.4%', impact: 'Critical' },
                    { sector: 'EV Infrastructure', region: 'Southeast Asia', growth: '+22.1%', impact: 'Moderate' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 group hover:border-accent/30 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Leaf className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{item.sector}</p>
                          <p className="text-xs text-muted-foreground">{item.region}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-accent font-bold text-sm">{item.growth}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{item.impact} Impact</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-white/5 bg-accent/5 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center accent-glow">
                  <PieChart className="w-8 h-8 text-accent" />
                </div>
                <h3 className="font-headline font-bold text-xl">Sector Diversification</h3>
                <p className="text-sm text-muted-foreground">Global climate portfolio risk analysis based on current policy compliance rates.</p>
                <Button className="w-full bg-accent text-black font-bold hover:bg-accent/80">Generate Detailed Report</Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}