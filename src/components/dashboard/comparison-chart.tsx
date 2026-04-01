"use client"

import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { TrendingUp, Loader2 } from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { INDICATORS } from "@/lib/climate-api"

export function ComparisonChart({ selectedCountry }: { selectedCountry: string }) {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchComparison() {
      setLoading(true)
      try {
        // We use Renewable Energy Share as the trend indicator because it has better annual coverage in WB V2
        const response = await fetch(`/api/compare?countries=${selectedCountry},WLD&indicator=${INDICATORS.RENEWABLE_ENERGY_SHARE}`)
        const json = await response.json()
        setData(json)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchComparison()
  }, [selectedCountry])

  return (
    <Card className="col-span-1 border-white/5 bg-card/50 backdrop-blur-xl">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-headline flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Renewable Energy Trend (%)
        </CardTitle>
        {loading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorLocal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#85CFE8" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#85CFE8" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorWorld" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1AF2D8" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#1AF2D8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
              <XAxis 
                dataKey="year" 
                stroke="#888888" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                stroke="#888888" 
                fontSize={12} 
                tickLine={false} 
                axisLine={false} 
                unit="%"
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#161B1D', border: '1px solid #ffffff10', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
                formatter={(value: any) => [`${Number(value).toFixed(1)}%`, ""]}
              />
              <Legend verticalAlign="top" height={36}/>
              <Area 
                type="monotone" 
                dataKey={selectedCountry} 
                name={selectedCountry}
                stroke="#85CFE8" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorLocal)" 
              />
              <Area 
                type="monotone" 
                dataKey="WLD" 
                name="Global Average"
                stroke="#1AF2D8" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorWorld)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
