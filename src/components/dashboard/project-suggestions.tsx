"use client"

import { useEffect, useState } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Sparkles, Zap, Leaf, Shield } from "lucide-react"
import { getAiProjectSuggestions, type AiProjectSuggestionsOutput } from "@/ai/flows/ai-project-suggestions"
import { Skeleton } from "@/components/ui/skeleton"

const CATEGORY_ICONS: Record<string, any> = {
  Energy: Zap,
  Agriculture: Leaf,
  Adaptation: Shield,
  Transport: Sparkles
}

export function ProjectSuggestions({ countryCode, countryName }: { countryCode: string, countryName: string }) {
  const [data, setData] = useState<AiProjectSuggestionsOutput | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchSuggestions() {
      setLoading(true)
      try {
        const result = await getAiProjectSuggestions({
          countryName,
          countryCode,
          renewableEnergyShare: 20,
          co2EmissionsPerCapita: 4.5,
          investmentOpportunitiesOverview: "Focus on green infrastructure and resilient urban planning."
        })
        setData(result)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchSuggestions()
  }, [countryCode, countryName])

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="w-5 h-5 text-accent animate-pulse" />
        <h2 className="text-xl font-headline font-bold">Climate Action Strategy</h2>
      </div>
      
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