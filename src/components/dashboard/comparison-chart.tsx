"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { TrendingUp } from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const data = [
  { year: '2018', USA: 15.2, Germany: 8.6, Ethiopia: 0.1, Kenya: 0.4 },
  { year: '2019', USA: 14.8, Germany: 8.2, Ethiopia: 0.1, Kenya: 0.5 },
  { year: '2020', USA: 13.5, Germany: 7.4, Ethiopia: 0.1, Kenya: 0.4 },
  { year: '2021', USA: 14.2, Germany: 7.8, Ethiopia: 0.2, Kenya: 0.6 },
  { year: '2022', USA: 13.9, Germany: 7.2, Ethiopia: 0.2, Kenya: 0.5 },
  { year: '2023', USA: 13.4, Germany: 6.9, Ethiopia: 0.2, Kenya: 0.6 },
]

export function ComparisonChart() {
  return (
    <Card className="col-span-1 border-white/5 bg-card/50 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-xl font-headline flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Emissions Trend (Metric Tons CO₂/Capita)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorUSA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#85CFE8" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#85CFE8" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorGermany" x1="0" y1="0" x2="0" y2="1">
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
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#161B1D', border: '1px solid #ffffff10', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Legend verticalAlign="top" height={36}/>
              <Area 
                type="monotone" 
                dataKey="USA" 
                stroke="#85CFE8" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorUSA)" 
              />
              <Area 
                type="monotone" 
                dataKey="Germany" 
                stroke="#1AF2D8" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorGermany)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}