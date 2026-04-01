"use client"

import { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Sparkles, Zap, Leaf, Shield, AlertCircle } from "lucide-react"
import { getAiProjectSuggestions, type AiProjectSuggestionsOutput } from "@/ai/flows/ai-project-suggestions"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const CATEGORY_ICONS: Record<string, any> = {
  Energy: Zap,
  Agriculture: Leaf,
  Adaptation: Shield,
  Transport: Sparkles
}

export function ProjectSuggestions({ 
  countryCode, 
  countryName, 
  context 
}: { 
  countryCode: string, 
  countryName: string,
  context?: { renewableShare?: number, co2Emissions?: number, gdp?: number }
}) {
  const [data, setData] = useState<AiProjectSuggestionsOutput | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchSuggestions() {
      setLoading(true)
      setError(null)
      try {
        const result = await getAiProjectSuggestions({
          countryName,
          countryCode,
          renewableEnergyShare: context?.renewableShare || 20,
          co2EmissionsPerCapita: context?.co2Emissions || 4.5,
          gdpPerCapita: context?.gdp,
          investmentOpportunitiesOverview: "Focus on green infrastructure and climate resilience."
        })
        setData(result)
      } catch (e: any) {
        console.error("AI Suggestions Error:", e)
        
        // Detect quota or resource exhaustion errors
        const errorMessage = e.message || ""
        const isQuotaError = errorMessage.includes("429") || 
                           errorMessage.includes("quota") || 
                           errorMessage.includes("RESOURCE_EXHAUSTED") ||
                           errorMessage.includes("Internal Server Error") // Server actions often mask specific errors as 500

        if (isQuotaError) {
          setError("AI service is currently at capacity. Showing historical recommendations.")
        } else {
          setError("Unable to generate live AI strategies. Using historical recommendations.")
        }

        // Always provide fallback data for a smooth user experience
        setData({
          suggestions: [
            {
              title: "Grid Modernization",
              description: `Strategic infrastructure upgrade for ${countryName} to support increased renewable energy integration and stabilize the national power grid.`,
              metric: "Increase grid stability by 25%",
              impactCategory: "Energy"
            },
            {
              title: "Urban Forestation",
              description: "Large-scale expansion of green spaces in major metropolitan areas to combat heat island effects and improve local air quality.",
              metric: "Reduce urban temperatures by 2°C",
              impactCategory: "Adaptation"
            },
            {
              title: "EV Transit Subsidy",
              description: "Public-private partnership to accelerate the transition to electric public transport through targeted subsidies and charging infrastructure.",
              metric: "Reduce transport emissions by 15%",
              impactCategory: "Transport"
            }
          ]
        })
      } finally {
        setLoading(false)
      }
    }
    fetchSuggestions()
  }, [countryCode, countryName, context])

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-5 h-5 text-accent animate-pulse" />
        <h2 className="text-xl font-headline font-bold">Climate Action Strategy</h2>
      </div>

      {error && (
        <Alert className="bg-amber-500/10 border-amber-500/20 text-amber-500 mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Service Notice</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 bg-white/5 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data?.suggestions.map((suggestion, idx) => {
            const Icon = CATEGORY_ICONS[suggestion.impactCategory] || Sparkles
            return (
              <Card key={idx} className="border-white/5 bg-card/40 backdrop-blur hover:bg-white/5 transition-all group overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div className="p-2 rounded-lg bg-accent/10">
                      <Icon className="w-5 h-5 text-accent" />
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">{suggestion.impactCategory}</span>
                  </div>
                  <CardTitle className="text-lg mt-3 font-headline group-hover:text-accent transition-colors">
                    {suggestion.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {suggestion.description}
                  </p>
                  <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
                    <span className="text-[10px] text-primary uppercase font-bold block mb-1">Target Metric</span>
                    <span className="text-sm font-medium">{suggestion.metric}</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
