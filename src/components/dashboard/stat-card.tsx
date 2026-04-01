"use client"

import { Card } from "@/components/ui/card"
import { ArrowUpRight, ArrowDownRight, LucideIcon, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatCardProps {
  title: string
  value: string | number
  subtext: string
  trend?: "up" | "down"
  icon: LucideIcon
  className?: string
  loading?: boolean
}

export function StatCard({ title, value, subtext, trend, icon: Icon, className, loading }: StatCardProps) {
  return (
    <Card className={cn("relative overflow-hidden p-6 border-white/5 bg-card/50 backdrop-blur-xl cinematic-glow", className)}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground font-headline uppercase tracking-wider">{title}</p>
          <div className="flex items-baseline gap-2 mt-2">
            {loading ? (
              <Loader2 className="w-8 h-8 animate-spin text-accent/50" />
            ) : (
              <h3 className="text-3xl font-bold text-primary font-headline tracking-tighter">{value}</h3>
            )}
          </div>
          <div className="flex items-center mt-2 space-x-2">
            {trend && !loading && (
              <span className={cn(
                "flex items-center text-xs font-medium px-1.5 py-0.5 rounded-full",
                trend === 'up' ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
              )}>
                {trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                {trend === 'up' ? 'Increase' : 'Decrease'}
              </span>
            )}
            <span className="text-xs text-muted-foreground">{subtext}</span>
          </div>
        </div>
        <div className="p-3 bg-primary/10 rounded-xl">
          <Icon className="w-6 h-6 text-primary" />
        </div>
      </div>
      <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-primary/5 rounded-full blur-2xl" />
    </Card>
  )
}
