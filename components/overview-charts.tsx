"use client"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Pie, PieChart, Cell } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function OverviewCharts({
  tracksCount,
  subjectsCount,
}: {
  tracksCount: number
  subjectsCount: number
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="border bg-card lg:col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-muted-foreground">Tracks vs Completion %</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="-mx-2 md:mx-0 overflow-x-auto md:overflow-visible">
            <div className="min-w-[420px] md:min-w-0 px-2">
              <ChartContainer config={{ tracks: { label: "Tracks", color: "#2563EB" } }} className="aspect-[16/9]">
                <BarChart data={[{ name: "All", tracks: tracksCount }] }>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="tracks" fill="#2563EB" radius={4} />
                </BarChart>
              </ChartContainer>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="border bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-muted-foreground">Subjects Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="-mx-2 md:mx-0 overflow-x-auto md:overflow-visible">
            <div className="min-w-[420px] md:min-w-0 px-2">
              <ChartContainer config={{ a: { color: "#2563EB" }, b: { color: "#FACC15" } }} className="aspect-[16/9]">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                  <Pie data={[{ name: "Subjects", value: subjectsCount }, { name: "Others", value: Math.max(0, 10 - subjectsCount) }]} dataKey="value" nameKey="name" innerRadius={40} outerRadius={60} paddingAngle={2}>
                    <Cell fill="#2563EB" />
                    <Cell fill="#FACC15" />
                  </Pie>
                  <ChartLegend content={<ChartLegendContent />} />
                </PieChart>
              </ChartContainer>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


