import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Hash, TrendingUp } from 'lucide-react';
import { decodeHtmlEntities } from '@/lib/helpers';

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

interface WordCloudProps {
  videos: VideoData[];
}

interface WordFrequency {
  word: string;
  count: number;
  size: number;
}

export function WordCloud({ videos }: WordCloudProps) {
  const [topWords, setTopWords] = useState<WordFrequency[]>([]);
  const [hashtags, setHashtags] = useState<WordFrequency[]>([]);

  useEffect(() => {
    if (videos.length === 0) return;

    // Decode HTML entities and combine all titles and descriptions
    const allText = videos
      .map(v => `${decodeHtmlEntities(v.title)} ${decodeHtmlEntities(v.description)}`)
      .join(' ');

    // Extract hashtags with improved filtering
    const hashtagMatches = allText.match(/#[\w]+/g) || [];
    const hashtagCounts: { [key: string]: number } = {};
    hashtagMatches.forEach(tag => {
      const cleanTag = tag.toLowerCase();
      // Filter: Skip numeric-only hashtags and malformed hashtags
      const isNumericOnly = /^#\d+$/.test(cleanTag);
      const isMalformed = /^#(https?|www|ftp)\b/.test(cleanTag);
      
      if (!isNumericOnly && !isMalformed && cleanTag.length > 1) {
        hashtagCounts[cleanTag] = (hashtagCounts[cleanTag] || 0) + 1;
      }
    });

    // Common words to exclude
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
      'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
      'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'i', 'you', 'he', 'she',
      'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'her', 'its',
      'our', 'their', 'this', 'that', 'these', 'those', 'who', 'what', 'where', 'when', 'why',
      'how', 'all', 'any', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor',
      'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'now', 'here', 'there',
      'up', 'out', 'if', 'about', 'into', 'through', 'during', 'before', 'after', 'above', 'below',
      'from', 'down', 'off', 'over', 'under', 'again', 'further', 'then', 'once'
    ]);

    // Extract and count words
    const words = allText
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.has(word));

    const wordCounts: { [key: string]: number } = {};
    words.forEach(word => {
      wordCounts[word] = (wordCounts[word] || 0) + 1;
    });

    // Sort and get top words
    const sortedWords = Object.entries(wordCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 30)
      .map(([word, count], index) => ({
        word,
        count,
        size: Math.max(12, 24 - index * 0.5) // Font size calculation
      }));

    const sortedHashtags = Object.entries(hashtagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 15)
      .map(([word, count], index) => ({
        word,
        count,
        size: Math.max(12, 20 - index * 0.4)
      }));

    setTopWords(sortedWords);
    setHashtags(sortedHashtags);
  }, [videos]);

  const getWordColor = (index: number): string => {
    const colors = [
      'text-chart-1',
      'text-chart-2', 
      'text-chart-3',
      'text-chart-4',
      'text-chart-5',
      'text-primary',
      'text-accent'
    ];
    return colors[index % colors.length];
  };

  const getWordOpacity = (index: number): string => {
    if (index < 5) return 'opacity-100';
    if (index < 10) return 'opacity-80';
    if (index < 20) return 'opacity-60';
    return 'opacity-40';
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unique Words</CardTitle>
            <MessageCircle className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-1">
              {topWords.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Word</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-chart-2">
              {topWords[0]?.word || 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">
              {topWords[0]?.count || 0} occurrences
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hashtags</CardTitle>
            <Hash className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-3">
              {hashtags.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Hashtag</CardTitle>
            <Hash className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-sm font-bold text-chart-4">
              {hashtags[0]?.word || 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">
              {hashtags[0]?.count || 0} uses
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Word Cloud Visualization */}
      <Card className="animate-fade-in">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Most Used Keywords
          </CardTitle>
          <CardDescription>
            Popular words from video titles and descriptions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-8 bg-gradient-to-br from-muted/20 to-muted/40 rounded-lg min-h-[300px] flex flex-wrap items-center justify-center gap-2">
            {topWords.map((wordData, index) => (
              <span
                key={wordData.word}
                className={`
                  font-bold cursor-pointer transition-all duration-300 hover:scale-110 hover:opacity-100
                  ${getWordColor(index)} ${getWordOpacity(index)}
                `}
                style={{ 
                  fontSize: `${wordData.size}px`,
                  lineHeight: 1.2,
                  margin: `${Math.random() * 4}px`
                }}
                title={`"${wordData.word}" appears ${wordData.count} times`}
              >
                {wordData.word}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Hashtags Section */}
      {hashtags.length > 0 && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Hash className="h-5 w-5" />
              Popular Hashtags
            </CardTitle>
            <CardDescription>
              Most frequently used hashtags
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {hashtags.map((hashtag, index) => (
                <Badge 
                  key={hashtag.word}
                  variant="secondary"
                  className={`
                    ${getWordColor(index)} hover:scale-105 transition-transform cursor-pointer
                    ${index < 3 ? 'text-base py-2 px-4' : 'text-sm py-1 px-3'}
                  `}
                  title={`Used ${hashtag.count} times`}
                >
                  {hashtag.word} ({hashtag.count})
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Keywords List */}
      <Card className="animate-fade-in">
        <CardHeader>
          <CardTitle>Keyword Analysis</CardTitle>
          <CardDescription>
            Top 15 keywords with frequency data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topWords.slice(0, 15).map((wordData, index) => (
              <div 
                key={wordData.word}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                    {index + 1}
                  </Badge>
                  <span className={`font-medium ${getWordColor(index)}`}>
                    {wordData.word}
                  </span>
                </div>
                <Badge variant="secondary">
                  {wordData.count}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}