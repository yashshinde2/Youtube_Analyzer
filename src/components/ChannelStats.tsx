import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Eye, Video, TrendingUp, Calendar, Clock, Zap, BarChart3 } from 'lucide-react';
import { formatNumber, decodeHtmlEntities } from '@/lib/helpers';
import React from 'react';

interface ChannelData {
  id: string;
  title: string;
  description: string;
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  thumbnail: string;
  publishedAt: string;
}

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

interface ChannelStatsProps {
  channelData: ChannelData;
  videos: VideoData[];
}

function ChannelStatsComponent({ channelData, videos }: ChannelStatsProps) {
  const averageViews = videos.length > 0 
    ? Math.round(videos.reduce((sum, video) => sum + video.viewCount, 0) / videos.length)
    : 0;

  const totalLikes = videos.reduce((sum, video) => sum + video.likeCount, 0);
  const totalComments = videos.reduce((sum, video) => sum + video.commentCount, 0);

  const channelAge = Math.floor(
    (new Date().getTime() - new Date(channelData.publishedAt).getTime()) / (1000 * 60 * 60 * 24)
  );

  const topVideo = videos.reduce((max, video) => 
    video.viewCount > max.viewCount ? video : max, 
    videos[0] || { viewCount: 0, title: 'N/A' }
  );

  // Calculate upload frequency based on actual date range (not just dividing by 7)
  const calculateUploadFrequency = (): number => {
    if (videos.length < 2) return 0;
    
    const dates = videos
      .map(v => new Date(v.publishedAt).getTime())
      .sort((a, b) => a - b);
    
    const oldestDate = dates[0];
    const newestDate = dates[dates.length - 1];
    const daysBetween = (newestDate - oldestDate) / (1000 * 60 * 60 * 24);
    
    if (daysBetween === 0) return 0;
    return Math.round((videos.length / daysBetween) * 7);
  };

  const uploadFrequency = calculateUploadFrequency();

  // Calculate view-to-subscriber ratio (Channel strength metric)
  const viewsPerSubscriber = channelData.subscriberCount > 0
    ? (averageViews / channelData.subscriberCount)
    : 0;

  // Detect performance outliers (videos 2x above/50% below average)
  const performanceOutliers = videos.filter(v => {
    const ratio = v.viewCount / averageViews;
    return ratio > 2 || ratio < 0.5;
  }).length;

  // Calculate engagement rate
  const engagementRate = averageViews > 0
    ? (((totalLikes + totalComments) / (averageViews * videos.length)) * 100).toFixed(2)
    : '0.00';

  return (
    <div className="space-y-6">
      {/* Channel Header */}
      <Card className="animate-fade-in">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <img 
              src={channelData.thumbnail} 
              alt={channelData.title}
              className="w-24 h-24 rounded-full object-cover ring-4 ring-primary/20"
            />
            <div className="flex-1">
              <h2 className="text-3xl font-bold mb-2">{decodeHtmlEntities(channelData.title)}</h2>
              <p className="text-muted-foreground mb-4 line-clamp-2">
                {decodeHtmlEntities(channelData.description) || "No description available"}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="bg-gradient-primary text-white">
                  <Calendar className="h-3 w-3 mr-1" />
                  {channelAge} days old
                </Badge>
                <Badge variant="outline">
                  <Video className="h-3 w-3 mr-1" />
                  {videos.length} recent videos analyzed
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="animate-fade-in hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Subscribers</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {formatNumber(channelData.subscriberCount)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total subscribers
            </p>
          </CardContent>
        </Card>

        <Card className="animate-fade-in hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
            <Eye className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2">
              {formatNumber(channelData.viewCount)}
            </div>
            <p className="text-xs text-muted-foreground">
              All-time views
            </p>
          </CardContent>
        </Card>

        <Card className="animate-fade-in hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Views</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-3">
              {formatNumber(averageViews)}
            </div>
            <p className="text-xs text-muted-foreground">
              Per recent video
            </p>
          </CardContent>
        </Card>

        <Card className="animate-fade-in hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
            <Video className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-4">
              {formatNumber(channelData.videoCount)}
            </div>
            <p className="text-xs text-muted-foreground">
              Published videos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-base">Top Performer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="font-medium line-clamp-2">{topVideo.title}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Eye className="h-3 w-3" />
                {formatNumber(topVideo.viewCount)} views
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-base">Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Likes:</span>
                <span className="font-medium">{formatNumber(totalLikes)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Comments:</span>
                <span className="font-medium">{formatNumber(totalComments)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-base">Upload Frequency</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-primary">
                {uploadFrequency}
              </div>
              <p className="text-sm text-muted-foreground">
                Videos per week (calculated)
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Views per Subscriber
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-chart-1">
                {viewsPerSubscriber.toFixed(2)}x
              </div>
              <p className="text-sm text-muted-foreground">
                Channel strength metric
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Engagement Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-chart-2">
                {engagementRate}%
              </div>
              <p className="text-sm text-muted-foreground">
                Likes + Comments per view
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Performance Outliers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-chart-3">
                {performanceOutliers}
              </div>
              <p className="text-sm text-muted-foreground">
                Videos significantly above/below avg
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export const ChannelStats = React.memo(ChannelStatsComponent);