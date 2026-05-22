import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataIntelligence } from "@/lib/data/intelligence"
import { Trophy, TrendingUp, Calendar, Activity } from "lucide-react"

export async function LiveStatsGrid() {
    // Fetch real data from all working scrapers
    const [plTable, f1Drivers, ufcEvents, nbaTable] = await Promise.allSettled([
        DataIntelligence.getSportsData('pl_table'),
        DataIntelligence.getSportsData('f1_driver_standings'),
        DataIntelligence.getSportsData('ufc_events'),
        DataIntelligence.getSportsData('nba_table')
    ])

    // Extract leader data
    const plLeader = plTable.status === 'fulfilled' && Array.isArray(plTable.value) && plTable.value[0]
        ? plTable.value[0]
        : null

    const f1Leader = f1Drivers.status === 'fulfilled' && Array.isArray(f1Drivers.value) && f1Drivers.value[0]
        ? f1Drivers.value[0]
        : null

    const nextUfcEvent = ufcEvents.status === 'fulfilled' && Array.isArray(ufcEvents.value) && ufcEvents.value[0]
        ? ufcEvents.value[0]
        : null

    const nbaLeader = nbaTable.status === 'fulfilled' && Array.isArray(nbaTable.value) && nbaTable.value[0]
        ? nbaTable.value[0]
        : null

    const stats = [
        {
            title: "Premier League Leader",
            value: plLeader?.team || "Loading...",
            subtitle: plLeader ? `${plLeader.points} pts • ${plLeader.played} played` : "Fetching data...",
            icon: Trophy,
            color: "text-purple-500"
        },
        {
            title: "F1 Championship Leader",
            value: f1Leader?.driver || "Loading...",
            subtitle: f1Leader ? `${f1Leader.points} pts • ${f1Leader.team}` : "Fetching data...",
            icon: TrendingUp,
            color: "text-red-500"
        },
        {
            title: "Next UFC Event",
            value: nextUfcEvent?.name || "Loading...",
            subtitle: nextUfcEvent?.date || "Fetching data...",
            icon: Calendar,
            color: "text-orange-500"
        },
        {
            title: "NBA Eastern Leader",
            value: nbaLeader?.team || "Loading...",
            subtitle: nbaLeader ? `${nbaLeader.wins}-${nbaLeader.losses}` : "Fetching data...",
            icon: Activity,
            color: "text-blue-500"
        }
    ]

    return (
        <section className="py-8">
            <div className="container">
                <h2 className="mb-6 text-2xl font-bold tracking-tight">Live Sports Stats</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {stats.map((stat, idx) => (
                        <Card key={idx} className="border-l-4 border-l-primary/50">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">
                                    {stat.title}
                                </CardTitle>
                                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold truncate">{stat.value}</div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    {stat.subtitle}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    )
}
