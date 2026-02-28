import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, TrendingUp, BarChart3 } from 'lucide-react';

interface VideoData {
  id: string;
  title: string;
  description: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt: string;
  duration: string;
  thumbnail: string;
}

interface UploadHeatmapProps {
  videos: VideoData[];
}

interface HeatmapData {
  day: number;
  hour: number;
  count: number;
  intensity: string;
}

interface DayStats {
  day: string;
  count: number;
  percentage: number;
}

interface HourStats {
  hour: string;
  count: number;
  percentage: number;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const HOUR_LABELS = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);

export function UploadHeatmap({ videos }: UploadHeatmapProps) {
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [dayStats, setDayStats] = useState<DayStats[]>([]);
  const [hourStats, setHourStats] = useState<HourStats[]>([]);
  const [bestDay, setBestDay] = useState<string>('');
  const [bestHour, setBestHour] = useState<string>('');

  useEffect(() => {
    if (videos.length === 0) return;

    // Initialize heatmap grid
    const grid: { [key: string]: number } = {};
    const dayCount: { [key: number]: number } = {};
    const hourCount: { [key: number]: number } = {};

    // Process each video
    videos.forEach(video => {
      const date = new Date(video.publishedAt);
      const day = date.getDay(); // 0 = Sunday
      const hour = date.getHours();
      
      const key = `${day}-${hour}`;
      grid[key] = (grid[key] || 0) + 1;
      dayCount[day] = (dayCount[day] || 0) + 1;
      hourCount[hour] = (hourCount[hour] || 0) + 1;
    });

    // Find max count for intensity calculation
    const maxCount = Math.max(...Object.values(grid));

    // Create heatmap data
    const heatmap: HeatmapData[] = [];
    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        const key = `${day}-${hour}`;
        const count = grid[key] || 0;
        const intensity = maxCount > 0 ? (count / maxCount) : 0;
        
        let intensityClass = 'opacity-10';
        if (intensity > 0.8) intensityClass = 'opacity-100';
        else if (intensity > 0.6) intensityClass = 'opacity-80';
        else if (intensity > 0.4) intensityClass = 'opacity-60';
        else if (intensity > 0.2) intensityClass = 'opacity-40';
        else if (intensity > 0) intensityClass = 'opacity-20';

        heatmap.push({
          day,
          hour,
          count,
          intensity: intensityClass
        });
      }
    }

    // Create day statistics
    const dayStatsData: DayStats[] = Array.from({ length: 7 }, (_, i) => {
      const count = dayCount[i] || 0;
      return {
        day: DAY_NAMES[i],
        count,
        percentage: videos.length > 0 ? Math.round((count / videos.length) * 100) : 0
      };
    });

    // Create hour statistics
    const hourStatsData: HourStats[] = Array.from({ length: 24 }, (_, i) => {
      const count = hourCount[i] || 0;
      return {
        hour: HOUR_LABELS[i],
        count,
        percentage: videos.length > 0 ? Math.round((count / videos.length) * 100) : 0
      };
    });

    // Find best upload times
    const bestDayData = dayStatsData.reduce((max, current) => 
      current.count > max.count ? current : max, dayStatsData[0] || { day: 'N/A', count: 0 }
    );

    const bestHourData = hourStatsData.reduce((max, current) => 
      current.count > max.count ? current : max, hourStatsData[0] || { hour: 'N/A', count: 0 }
    );

    setHeatmapData(heatmap);
    setDayStats(dayStatsData.sort((a, b) => b.count - a.count));
    setHourStats(hourStatsData.sort((a, b) => b.count - a.count));
    setBestDay(bestDayData.day);
    setBestHour(bestHourData.hour);
  }, [videos]);

  const getIntensityColor = (count: number): string => {
    if (count === 0) return 'bg-muted/20';
    if (count === 1) return 'bg-chart-1/30';
    if (count === 2) return 'bg-chart-1/50';
    if (count === 3) return 'bg-chart-1/70';
    return 'bg-chart-1';
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Day</CardTitle>
            <Calendar className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-chart-1">
              {bestDay}
            </div>
            <p className="text-xs text-muted-foreground">
              Most uploads
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Hour</CardTitle>
            <Clock className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-chart-2">
              {bestHour}
            </div>
            <p className="text-xs text-muted-foreground">
              Peak upload time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upload Days</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-3">
              {dayStats.filter(d => d.count > 0).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Active days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Consistency</CardTitle>
            <BarChart3 className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-chart-4">
              {Math.round((dayStats.filter(d => d.count > 0).length / 7) * 100)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Week coverage
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Heatmap Visualization */}
      <Card className="animate-fade-in">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upload Schedule Heatmap
          </CardTitle>
          <CardDescription>
            When videos are typically published (darker = more uploads)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Hours Header */}
            <div className="grid grid-cols-25 gap-1 text-xs">
              <div></div> {/* Empty corner */}
              {HOUR_LABELS.filter((_, i) => i % 2 === 0).map((hour, i) => (
                <div key={hour} className="text-center text-muted-foreground col-span-2">
                  {hour.split(':')[0]}
                </div>
              ))}
            </div>

            {/* Heatmap Grid */}
            <div className="space-y-1">
              {DAY_NAMES.map((dayName, dayIndex) => (
                <div key={dayName} className="grid grid-cols-25 gap-1 items-center">
                  <div className="text-xs text-muted-foreground text-right pr-2 w-16">
                    {dayName.slice(0, 3)}
                  </div>
                  {Array.from({ length: 24 }, (_, hourIndex) => {
                    const cellData = heatmapData.find(d => d.day === dayIndex && d.hour === hourIndex);
                    return (
                      <div
                        key={`${dayIndex}-${hourIndex}`}
                        className={`
                          w-4 h-4 rounded-sm cursor-pointer transition-all duration-200 hover:scale-125 hover:z-10 relative
                          ${getIntensityColor(cellData?.count || 0)}
                        `}
                        title={`${dayName} ${HOUR_LABELS[hourIndex]}: ${cellData?.count || 0} uploads`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Less</span>
              <div className="flex gap-1">
                <div className="w-3 h-3 rounded-sm bg-muted/20"></div>
                <div className="w-3 h-3 rounded-sm bg-chart-1/30"></div>
                <div className="w-3 h-3 rounded-sm bg-chart-1/50"></div>
                <div className="w-3 h-3 rounded-sm bg-chart-1/70"></div>
                <div className="w-3 h-3 rounded-sm bg-chart-1"></div>
              </div>
              <span>More</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Day and Hour Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Day Statistics */}
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle>Upload Days</CardTitle>
            <CardDescription>
              Videos uploaded by day of the week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dayStats.map((dayStat, index) => (
                <div key={dayStat.day} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center text-xs">
                      {index + 1}
                    </Badge>
                    <span className="font-medium">{dayStat.day}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="text-sm font-medium">{dayStat.count}</div>
                      <div className="text-xs text-muted-foreground">{dayStat.percentage}%</div>
                    </div>
                    <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-chart-1 transition-all duration-500"
                        style={{ width: `${dayStat.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Hour Statistics */}
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle>Upload Hours</CardTitle>
            <CardDescription>
              Most active upload times
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {hourStats.filter(h => h.count > 0).map((hourStat, index) => (
                <div key={hourStat.hour} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center text-xs">
                      {index + 1}
                    </Badge>
                    <span className="font-medium">{hourStat.hour}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="text-sm font-medium">{hourStat.count}</div>
                      <div className="text-xs text-muted-foreground">{hourStat.percentage}%</div>
                    </div>
                    <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-chart-2 transition-all duration-500"
                        style={{ width: `${hourStat.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}