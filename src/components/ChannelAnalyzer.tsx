import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Loader2, Youtube, BarChart3, Calendar, MessageCircle, TrendingUp, Users, Eye, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { VideoAnalytics } from './charts/VideoAnalytics';
import { WordCloud } from './charts/WordCloud';
import { UploadHeatmap } from './charts/UploadHeatmap';
import { ChannelStats } from './ChannelStats';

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

export function ChannelAnalyzer() {
  const [channelUrl, setChannelUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [channelData, setChannelData] = useState<ChannelData | null>(null);
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Validate API key format (should be at least 20 characters)
  const isValidApiKey = (key: string): boolean => {
    return key.trim().length > 0;
  };

  // Validate channel URL format more strictly
  const validateChannelUrl = (url: string): boolean => {
    const cleanUrl = url.trim().toLowerCase();
    const youtubePatterns = [
      /youtube\.com\/(channel|c|user|@)\/[\w-]+/,
      /youtube\.com\/@[\w.-]+/,
      /^@?[\w.-]{3,}$/ // Just a handle
    ];
    return youtubePatterns.some(pattern => pattern.test(cleanUrl));
  };

  const extractChannelInfo = (url: string): { type: string; identifier: string } | null => {
    const cleanUrl = url.trim();
    
    // Channel ID pattern (UC...)
    const channelIdMatch = cleanUrl.match(/(?:https?:\/\/)?(?:www\.)?youtube\.com\/channel\/([a-zA-Z0-9_-]+)/i);
    if (channelIdMatch) {
      return { type: 'id', identifier: channelIdMatch[1] };
    }

    // Handle @username format
    const handleMatch = cleanUrl.match(/(?:https?:\/\/)?(?:www\.)?youtube\.com\/@([a-zA-Z0-9_.-]+)/i);
    if (handleMatch) {
      return { type: 'handle', identifier: handleMatch[1] };
    }

    // Handle custom URL /c/ format
    const customMatch = cleanUrl.match(/(?:https?:\/\/)?(?:www\.)?youtube\.com\/c\/([a-zA-Z0-9_.-]+)/i);
    if (customMatch) {
      return { type: 'custom', identifier: customMatch[1] };
    }

    // Handle /user/ format
    const userMatch = cleanUrl.match(/(?:https?:\/\/)?(?:www\.)?youtube\.com\/user\/([a-zA-Z0-9_.-]+)/i);
    if (userMatch) {
      return { type: 'user', identifier: userMatch[1] };
    }

    // Handle just the username/handle without full URL
    if (!cleanUrl.includes('youtube.com') && cleanUrl.length > 3) {
      return { type: 'handle', identifier: cleanUrl.replace(/^@/, '').trim() };
    }

    return null;
  };

  const analyzeChannel = async () => {
    // Reset error state
    setError(null);

    if (!channelUrl.trim()) {
      const errorMsg = "Please enter a YouTube channel URL (e.g., @channelname or https://youtube.com/@channelname)";
      setError(errorMsg);
      toast({
        title: "URL Required",
        description: errorMsg,
        variant: "destructive"
      });
      return;
    }

    if (!validateChannelUrl(channelUrl)) {
      const errorMsg = "Invalid YouTube channel URL format. Please enter a valid YouTube channel URL.";
      setError(errorMsg);
      toast({
        title: "Invalid URL Format",
        description: errorMsg,
        variant: "destructive"
      });
      return;
    }

    if (!isValidApiKey(apiKey)) {
      const errorMsg = "Please enter a valid YouTube Data API key from Google Cloud Console";
      setError(errorMsg);
      toast({
        title: "API Key Required", 
        description: errorMsg,
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    try {
      const abortController = new AbortController();
      const timeoutId = setTimeout(() => abortController.abort(), 30000); // 30 second timeout

      const channelInfo = extractChannelInfo(channelUrl);
      if (!channelInfo) {
        throw new Error('Invalid YouTube channel URL format. Please enter a valid YouTube channel URL.');
      }

      let channelResponse;
      let channelResult;

      // Try different strategies based on the URL type
      if (channelInfo.type === 'id') {
        // Direct channel ID lookup
        channelResponse = await fetch(
          `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${encodeURIComponent(channelInfo.identifier)}&key=${encodeURIComponent(apiKey)}`,
          { signal: abortController.signal }
        );
        channelResult = await channelResponse.json();
      } else {
        // For handles, custom URLs, and usernames, use search first to get channel ID
        const searchResponse = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(channelInfo.identifier)}&type=channel&maxResults=1&key=${encodeURIComponent(apiKey)}`,
          { signal: abortController.signal }
        );
        
        if (!searchResponse.ok) {
          if (searchResponse.status === 403) {
            throw new Error('API key quota exceeded. Please try again later or use a different API key.');
          }
          if (searchResponse.status === 401) {
            throw new Error('Invalid API key. Please check your key in Google Cloud Console.');
          }
          throw new Error('Failed to search for channel. Please check your API key.');
        }
        
        const searchResult = await searchResponse.json();
        
        if (!searchResult.items || searchResult.items.length === 0) {
          throw new Error('Channel not found. Please check the channel name or URL and try again.');
        }
        
        const channelId = searchResult.items[0].snippet.channelId;
        
        // Now get the full channel details
        channelResponse = await fetch(
          `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${encodeURIComponent(channelId)}&key=${encodeURIComponent(apiKey)}`,
          { signal: abortController.signal }
        );
        channelResult = await channelResponse.json();
      }

      if (!channelResponse.ok) {
        if (channelResponse.status === 403) {
          throw new Error('API quota has been exceeded. Please try again later.');
        }
        if (channelResponse.status === 401) {
          throw new Error('Invalid or expired API key. Please check your key.');
        }
        throw new Error('Failed to fetch channel data. Please verify your API key has proper permissions.');
      }
      
      if (!channelResult.items || channelResult.items.length === 0) {
        throw new Error('Channel not found. Please verify the URL is correct.');
      }

      const channel = channelResult.items[0];
      const channelDetails: ChannelData = {
        id: channel.id,
        title: channel.snippet.title,
        description: channel.snippet.description || '',
        subscriberCount: parseInt(channel.statistics.subscriberCount || '0'),
        viewCount: parseInt(channel.statistics.viewCount || '0'),
        videoCount: parseInt(channel.statistics.videoCount || '0'),
        thumbnail: channel.snippet.thumbnails?.medium?.url || channel.snippet.thumbnails?.default?.url || '',
        publishedAt: channel.snippet.publishedAt
      };

      // Fetch recent videos
      const videosResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${encodeURIComponent(channel.id)}&maxResults=50&order=date&type=video&key=${encodeURIComponent(apiKey)}`,
        { signal: abortController.signal }
      );

      if (!videosResponse.ok) {
        console.warn('Failed to fetch videos, continuing with channel data only');
        setChannelData(channelDetails);
        setVideos([]);
        clearTimeout(timeoutId);
        toast({
          title: "Partial Analysis",
          description: "Channel data loaded, but video details could not be fetched. Please check your API quota.",
          variant: "default"
        });
        return;
      }

      const videosResult = await videosResponse.json();
      
      if (!videosResult.items || videosResult.items.length === 0) {
        setChannelData(channelDetails);
        setVideos([]);
        clearTimeout(timeoutId);
        toast({
          title: "No Videos Found",
          description: "Channel found but no public videos available for analysis.",
          variant: "default"
        });
        return;
      }

      interface SearchItem {
        id: { videoId: string };
        snippet: {
          title: string;
          description: string;
          publishedAt: string;
          thumbnails: { medium: { url: string } };
          channelId: string;
        };
      }
      const videoIds = (videosResult.items as SearchItem[]).map((item) => item.id.videoId).slice(0, 50).join(',');

      // Get detailed video statistics
      const videoStatsResponse = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails&id=${encodeURIComponent(videoIds)}&key=${encodeURIComponent(apiKey)}`,
        { signal: abortController.signal }
      );

      if (!videoStatsResponse.ok) {
        throw new Error('Failed to fetch video statistics');
      }

      const videoStatsResult = await videoStatsResponse.json();
      
      const videoData: VideoData[] = (videosResult.items as SearchItem[]).map((item, index: number) => {
        const stats = videoStatsResult.items?.[index]?.statistics || {};
        const contentDetails = videoStatsResult.items?.[index]?.contentDetails || {};
        
        return {
          id: item.id.videoId,
          title: item.snippet.title,
          description: item.snippet.description || '',
          viewCount: parseInt(stats.viewCount || '0'),
          likeCount: parseInt(stats.likeCount || '0'),
          commentCount: parseInt(stats.commentCount || '0'),
          publishedAt: item.snippet.publishedAt,
          duration: contentDetails.duration || 'PT0S',
          thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || ''
        };
      });

      setChannelData(channelDetails);
      setVideos(videoData);
      clearTimeout(timeoutId);

      toast({
        title: "Analysis Complete!",
        description: `Successfully analyzed ${channelDetails.title} with ${videoData.length} videos`
      });

    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : "An unexpected error occurred. Please try again.";
      
      setError(errorMessage);
      console.error('Error analyzing channel:', error);
      
      toast({
        title: "Analysis Failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-primary">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative container mx-auto px-4 py-20">
          <div className="text-center animate-fade-in">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-white/10 rounded-full backdrop-blur-sm animate-bounce-in">
                <Youtube className="h-12 w-12 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-bold text-white mb-4">
              YouTube Channel Analyzer
            </h1>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Get instant visual insights from any YouTube channel. Analyze views, engagement, upload patterns, and trending keywords with beautiful interactive charts.
            </p>
            
            {/* Input Section */}
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <Input
                  placeholder="Enter YouTube API Key (required)"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/60 backdrop-blur-sm"
                  type="password"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Input
                  placeholder="Enter YouTube channel URL (e.g., https://youtube.com/@channelname)"
                  value={channelUrl}
                  onChange={(e) => setChannelUrl(e.target.value)}
                  className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/60 backdrop-blur-sm"
                />
                <Button 
                  onClick={analyzeChannel}
                  disabled={isLoading}
                  className="bg-white text-primary hover:bg-white/90 font-semibold px-8"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Analyze Channel
                    </>
                  )}
                </Button>
              </div>
              <p className="text-sm text-white/70">
                Need an API key? Get one free at{' '}
                <a 
                  href="https://console.developers.google.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="underline hover:text-white"
                >
                  Google Cloud Console
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {channelData && (
        <div className="container mx-auto px-4 py-12 animate-slide-up">
          <ChannelStats channelData={channelData} videos={videos} />
          
          <Tabs defaultValue="analytics" className="mt-8">
            <TabsList className="grid w-full grid-cols-3 bg-card">
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Video Analytics
              </TabsTrigger>
              <TabsTrigger value="keywords" className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Keywords
              </TabsTrigger>
              <TabsTrigger value="schedule" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Upload Pattern
              </TabsTrigger>
            </TabsList>

            <TabsContent value="analytics" className="mt-6">
              <VideoAnalytics videos={videos} />
            </TabsContent>

            <TabsContent value="keywords" className="mt-6">
              <WordCloud videos={videos} />
            </TabsContent>

            <TabsContent value="schedule" className="mt-6">
              <UploadHeatmap videos={videos} />
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Empty State */}
      {!channelData && !isLoading && (
        <div className="container mx-auto px-4 py-20">
          <div className="text-center">
            <div className="p-6 bg-muted rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
              <Youtube className="h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-4">Ready to Analyze</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Enter a YouTube channel URL above to start analyzing video performance, trending keywords, and upload patterns.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}