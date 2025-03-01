
import { supabase } from '@/integrations/supabase/client';

interface SeedOptions {
  publisherCount: number;
  podcastsPerPublisher: number;
  episodesPerPodcast: number;
}

const animals = [
  'Lion', 'Elephant', 'Giraffe', 'Penguin', 'Dolphin', 
  'Koala', 'Panda', 'Tiger', 'Zebra', 'Kangaroo'
];

const fruits = [
  'Apple', 'Banana', 'Orange', 'Mango', 'Pineapple', 
  'Strawberry', 'Grape', 'Kiwi', 'Peach', 'Watermelon'
];

const generateRandomTitle = (type: string) => {
  const namesList = Math.random() > 0.5 ? animals : fruits;
  const adjectives = ['Amazing', 'Incredible', 'Fascinating', 'Inspiring', 'Innovative'];
  const name = namesList[Math.floor(Math.random() * namesList.length)];
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  return `${adjective} ${name} ${type}`;
};

const generateRandomDescription = () => {
  const intros = ['Explore', 'Discover', 'Journey through', 'Learn about', 'Dive into'];
  const subjects = Math.random() > 0.5 ? animals : fruits;
  const subject = subjects[Math.floor(Math.random() * subjects.length)];
  const outros = ['in this exciting episode', 'as we explore together', 'in this unique series', 'with our amazing guests', 'through engaging discussions'];
  
  return `${intros[Math.floor(Math.random() * intros.length)]} the world of ${subject} ${outros[Math.floor(Math.random() * outros.length)]}`;
};

const generateRandomImageUrl = () => {
  const imageId = Math.floor(Math.random() * 1000);
  return `https://picsum.photos/seed/${imageId}/500/500`;
};

const generateRandomContact = () => {
  return [
    {
      type: 'twitter',
      url: `https://twitter.com/${animals[Math.floor(Math.random() * animals.length)].toLowerCase()}`,
      display: `@${animals[Math.floor(Math.random() * animals.length)].toLowerCase()}`
    },
    {
      type: 'instagram',
      url: `https://instagram.com/${fruits[Math.floor(Math.random() * fruits.length)].toLowerCase()}`,
      display: `@${fruits[Math.floor(Math.random() * fruits.length)].toLowerCase()}`
    }
  ];
};

const generateRandomPlatforms = () => {
  const platforms = [
    { name: 'Spotify', url: 'https://open.spotify.com/show/example', icon: 'spotify' },
    { name: 'Apple Podcasts', url: 'https://podcasts.apple.com/podcast/example', icon: 'apple' },
    { name: 'Google Podcasts', url: 'https://podcasts.google.com/feed/example', icon: 'google' },
    { name: 'Amazon Music', url: 'https://music.amazon.com/podcasts/example', icon: 'amazon' },
    { name: 'Stitcher', url: 'https://www.stitcher.com/show/example', icon: 'stitcher' }
  ];
  
  return platforms.filter(() => Math.random() > 0.3);
};

const categories = ['Technology', 'Business', 'Education', 'Entertainment', 'Science', 'Arts'];
const languages = ['en', 'es', 'fr', 'de', 'it'];
const types = ['full', 'trailer', 'bonus'];

const generateNames = () => {
  const firstNames = ['John', 'Sarah', 'Michael', 'Emma', 'David', 'Sophie', 'James', 'Olivia'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
  
  return {
    firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
    lastName: lastNames[Math.floor(Math.random() * lastNames.length)]
  };
};

// Generate daily analytics data points with coherent constraints
const generateDailyAnalyticsData = (episodeId: string, publishDate: Date) => {
  const analyticsEntries = [];
  const today = new Date();
  const maxDays = Math.min(90, Math.floor((today.getTime() - publishDate.getTime()) / (24 * 60 * 60 * 1000)));
  
  for (let i = 0; i < maxDays; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Generate random analytics data with some variance but trending down for older dates
    const ageFactor = 1 - (i / maxDays); // Newer dates have higher values
    
    // Start with unique listeners (smallest number)
    const uniqueListeners = Math.floor(Math.random() * 30 * ageFactor) + 1;
    
    // Play count must be >= unique listeners
    const playMultiplier = 1 + Math.random(); // Between 1.0 and 2.0
    const playCount = Math.max(Math.floor(uniqueListeners * playMultiplier), uniqueListeners);
    
    // Average completion (as percentage)
    const avgCompletion = Math.min(100, Math.random() * 100 * ageFactor);
    
    // Total listening time (in seconds) must be >= play count
    // Average of 60s to 3600s per play
    const avgTimePerPlay = (Math.random() * 3540) + 60; // 1 min to 60 mins
    const totalListeningTime = Math.floor(playCount * avgTimePerPlay);
    
    analyticsEntries.push({
      episode_id: episodeId,
      date: date.toISOString().split('T')[0],
      unique_listeners: uniqueListeners,
      play_count: playCount,
      total_listening_time: totalListeningTime,
      average_completion: avgCompletion
    });
  }
  
  return analyticsEntries;
};

// Generate retention segments data
const generateRetentionData = (episodeId: string, duration: number) => {
  const retentionEntries = [];
  const segmentSize = 60; // 1 minute segments
  const segments = Math.ceil(duration / segmentSize);
  
  let listenerCount = Math.floor(Math.random() * 100) + 20; // Start with random number of listeners
  
  for (let i = 0; i < segments; i++) {
    const segmentStart = i * segmentSize;
    const segmentEnd = (i + 1) * segmentSize;
    
    // Decrease listeners gradually as we progress through the episode
    // But add some random variations
    if (i > 0) {
      const dropFactor = 0.9 + (Math.random() * 0.2); // 0.9-1.1
      listenerCount = Math.max(1, Math.floor(listenerCount * dropFactor));
    }
    
    // Calculate retention rate based on segment position
    const retentionRate = Math.max(1, 100 - (i / segments * 100) + (Math.random() * 10 - 5));
    
    retentionEntries.push({
      episode_id: episodeId,
      segment_start: segmentStart,
      segment_end: segmentEnd,
      listener_count: listenerCount,
      retention_rate: retentionRate
    });
  }
  
  return retentionEntries;
};

// Generate engagement scores
const generateEngagementScores = (episodeId: string, publishDate: Date) => {
  const engagementEntries = [];
  const today = new Date();
  const maxDays = Math.min(30, Math.floor((today.getTime() - publishDate.getTime()) / (24 * 60 * 60 * 1000)));
  
  for (let i = 0; i < maxDays; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Generate engagement score with some randomness
    // Newer episodes tend to have higher engagement
    const ageFactor = 1 - (i / maxDays);
    const baseScore = 50 + (Math.random() * 30);
    const score = Math.min(95, baseScore * ageFactor);
    
    engagementEntries.push({
      episode_id: episodeId,
      date: date.toISOString().split('T')[0],
      engagement_score: score,
      completion_weight: 0.4,
      interaction_weight: 0.3,
      retention_weight: 0.3
    });
  }
  
  return engagementEntries;
};

// Generate predictions data
const generatePredictionData = (episodeId: string, publishDate: Date) => {
  const predictionEntries = [];
  const today = new Date();
  const maxDays = Math.min(14, Math.floor((today.getTime() - publishDate.getTime()) / (24 * 60 * 60 * 1000)));
  
  for (let i = 0; i < maxDays; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Generate prediction with some randomness
    const predictedPlays = Math.floor(Math.random() * 100) + 10;
    const predictedCompletion = Math.min(95, Math.random() * 80 + 20);
    const confidenceScore = 0.3 + (Math.random() * 0.6);
    
    // For older dates, we can simulate actual data
    const actualPlays = i > 3 ? Math.floor(predictedPlays * (0.8 + Math.random() * 0.4)) : null;
    
    predictionEntries.push({
      episode_id: episodeId,
      prediction_date: date.toISOString().split('T')[0],
      predicted_plays: predictedPlays,
      predicted_completion: predictedCompletion,
      confidence_score: confidenceScore,
      actual_plays: actualPlays,
      features: JSON.stringify({})
    });
  }
  
  return predictionEntries;
};

// Generate anomaly detection data
const generateAnomalyData = (episodeId: string, publishDate: Date, podcastId: string) => {
  const anomalyEntries = [];
  const today = new Date();
  const daysOld = Math.floor((today.getTime() - publishDate.getTime()) / (24 * 60 * 60 * 1000));
  
  // Only generate anomalies with 20% probability and for episodes older than 7 days
  if (Math.random() > 0.8 && daysOld > 7) {
    const date = new Date(today);
    date.setDate(date.getDate() - Math.floor(Math.random() * Math.min(daysOld, 30)));
    
    const anomalyTypes = ['play_count', 'average_completion', 'listening_time'];
    const metric = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];
    
    const expectedValue = Math.floor(Math.random() * 100) + 10;
    const isPositive = Math.random() > 0.5;
    const deviationPercentage = 25 + Math.random() * 75; // 25% to 100% deviation
    const actualValue = isPositive 
      ? Math.floor(expectedValue * (1 + deviationPercentage/100))
      : Math.floor(expectedValue * (1 - deviationPercentage/100));
    
    const severities = ['low', 'medium', 'high', 'critical'];
    const severity = deviationPercentage < 40 ? 'low' : 
                    deviationPercentage < 60 ? 'medium' : 
                    deviationPercentage < 80 ? 'high' : 'critical';
    
    anomalyEntries.push({
      episode_id: episodeId,
      podcast_id: podcastId,
      anomaly_date: date.toISOString().split('T')[0],
      metric_name: metric,
      expected_value: expectedValue,
      actual_value: actualValue,
      deviation_percentage: deviationPercentage,
      severity: severity,
      is_positive: isPositive
    });
  }
  
  return anomalyEntries;
};

export const seedDatabase = async (options: SeedOptions = { publisherCount: 2, podcastsPerPublisher: 2, episodesPerPodcast: 6 }) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No authenticated user found');

    const { publisherCount, podcastsPerPublisher, episodesPerPodcast } = options;

    // Step 1: Create publishers
    const publishers = [];
    for (let i = 1; i <= publisherCount; i++) {
      const { data: publisher, error: publisherError } = await supabase
        .from('publishers')
        .insert({
          user_id: user.id,
          name: `${generateRandomTitle('Media')} ${i}`,
          description: generateRandomDescription(),
          website: `https://publisher${i}.example.com`,
          email: `publisher${i}@example.com`,
          logo_url: generateRandomImageUrl(),
          profile_image_url: generateRandomImageUrl(),
          contact_links: generateRandomContact()
        })
        .select()
        .single();

      if (publisherError) throw publisherError;
      publishers.push(publisher);
    }

    // Step 2: Create podcasts for each publisher
    const podcasts = [];
    for (const publisher of publishers) {
      for (let i = 1; i <= podcastsPerPublisher; i++) {
        const description = generateRandomDescription();
        const host = `${generateNames().firstName} ${generateNames().lastName}`;
        const editor = `${generateNames().firstName} ${generateNames().lastName}`;
        const producer = `${generateNames().firstName} ${generateNames().lastName}`;
        const { data: podcast, error: podcastError } = await supabase
          .from('podcasts')
          .insert({
            publisher_id: publisher.id,
            title: generateRandomTitle('Podcast'),
            description: description,
            short_description: description.substring(0, 150),
            author: `${publisher.name} Team`,
            cover_image_url: generateRandomImageUrl(),
            category: categories[Math.floor(Math.random() * categories.length)],
            category_2: Math.random() > 0.5 ? categories[Math.floor(Math.random() * categories.length)] : null,
            category_3: Math.random() > 0.7 ? categories[Math.floor(Math.random() * categories.length)] : null,
            language: languages[Math.floor(Math.random() * languages.length)],
            explicit: Math.random() > 0.5,
            copyright: `© ${new Date().getFullYear()} ${publisher.name}`,
            website: `https://podcast${i}.${publisher.website?.split('//')[1]}`,
            host: host,
            editor: editor,
            producer: producer,
            sound_designer: Math.random() > 0.5 ? `${generateNames().firstName} ${generateNames().lastName}` : null,
            sound_engineer: Math.random() > 0.5 ? `${generateNames().firstName} ${generateNames().lastName}` : null,
            scriptwriter: Math.random() > 0.5 ? `${generateNames().firstName} ${generateNames().lastName}` : null,
            platforms: generateRandomPlatforms(),
            view_count: Math.floor(Math.random() * 10000),
            trending_score: Math.random() * 100
          })
          .select()
          .single();

        if (podcastError) throw podcastError;
        podcasts.push(podcast);
      }
    }

    // Step 3: Create episodes for each podcast and generate analytics
    for (const podcast of podcasts) {
      const episodesToCreate = [];
      
      for (let i = 1; i <= episodesPerPodcast; i++) {
        const pubDate = new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000);
        const duration = Math.floor(Math.random() * 3600) + 600;
        const guest = Math.random() > 0.5 ? `${generateNames().firstName} ${generateNames().lastName}` : null;
        const viewCount = Math.floor(Math.random() * 5000);
        
        episodesToCreate.push({
          podcast_id: podcast.id,
          title: generateRandomTitle('Episode'),
          description: generateRandomDescription(),
          audio_url: `https://example.com/audio/${podcast.id}/episode${i}.mp3`,
          duration: duration,
          episode_number: i,
          season_number: Math.ceil(i / 3),
          publish_date: pubDate.toISOString(),
          type: types[Math.floor(Math.random() * types.length)],
          explicit: Math.random() > 0.5,
          image_url: Math.random() > 0.5 ? generateRandomImageUrl() : null,
          author: Math.random() > 0.5 ? podcast.author : null,
          publisher_name: podcast.title,
          host: podcast.host,
          editor: podcast.editor,
          producer: podcast.producer,
          guest: guest,
          sound_designer: podcast.sound_designer,
          sound_engineer: podcast.sound_engineer,
          scriptwriter: podcast.scriptwriter,
          view_count: viewCount,
          trending_score: Math.random() * 100
        });
      }

      const { data: episodes, error: episodesError } = await supabase
        .from('episodes')
        .insert(episodesToCreate)
        .select();

      if (episodesError) throw episodesError;
      
      // Generate analytics data for each episode
      for (const episode of episodes) {
        const pubDate = new Date(episode.publish_date);
        
        // 1. Daily analytics data
        const dailyAnalytics = generateDailyAnalyticsData(episode.id, pubDate);
        if (dailyAnalytics.length > 0) {
          const { error: analyticsError } = await supabase
            .from('daily_episode_analytics')
            .insert(dailyAnalytics);
            
          if (analyticsError) throw analyticsError;
        }
        
        // 2. Episode retention data
        const retentionData = generateRetentionData(episode.id, episode.duration);
        if (retentionData.length > 0) {
          const { error: retentionError } = await supabase
            .from('episode_retention')
            .insert(retentionData);
            
          if (retentionError) throw retentionError;
        }
        
        // 3. Engagement scores
        const engagementData = generateEngagementScores(episode.id, pubDate);
        if (engagementData.length > 0) {
          const { error: engagementError } = await supabase
            .from('engagement_scores')
            .insert(engagementData);
            
          if (engagementError) throw engagementError;
        }
        
        // 4. Predictions data
        const predictionsData = generatePredictionData(episode.id, pubDate);
        if (predictionsData.length > 0) {
          const { error: predictionsError } = await supabase
            .from('episode_predictions')
            .insert(predictionsData);
            
          if (predictionsError) throw predictionsError;
        }
        
        // 5. Anomalies data (occasional)
        const anomalyData = generateAnomalyData(episode.id, pubDate, episode.podcast_id);
        if (anomalyData.length > 0) {
          const { error: anomalyError } = await supabase
            .from('analytics_anomalies')
            .insert(anomalyData);
            
          if (anomalyError) throw anomalyError;
        }
      }
    }

    // Refresh materialized view for faster analytics
    await supabase.rpc('refresh_performance_summary');

    return { success: true };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};
