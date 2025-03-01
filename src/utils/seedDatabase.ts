
import { supabase } from '@/integrations/supabase/client';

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

// Generate daily analytics data points for the past 90 days
const generateDailyAnalyticsData = (episodeId: string, publishDate: Date) => {
  const analyticsEntries = [];
  const today = new Date();
  const maxDays = Math.min(90, Math.floor((today.getTime() - publishDate.getTime()) / (24 * 60 * 60 * 1000)));
  
  for (let i = 0; i < maxDays; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Generate random analytics data with some variance but trending down for older dates
    const ageFactor = 1 - (i / maxDays); // Newer dates have higher values
    
    analyticsEntries.push({
      episode_id: episodeId,
      date: date.toISOString().split('T')[0],
      play_count: Math.floor(Math.random() * 50 * ageFactor) + 1,
      total_listening_time: Math.floor(Math.random() * 3600 * ageFactor) + 60,
      unique_listeners: Math.floor(Math.random() * 30 * ageFactor) + 1,
      average_completion: Math.random() * 100 * ageFactor
    });
  }
  
  return analyticsEntries;
};

export const seedDatabase = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No authenticated user found');

    // Step 1: Create 2 publishers
    const publishers = [];
    for (let i = 1; i <= 2; i++) {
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

    // Step 2: Create 2 podcasts for each publisher
    const podcasts = [];
    for (const publisher of publishers) {
      for (let i = 1; i <= 2; i++) {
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

    // Step 3: Create episodes for each podcast
    for (const podcast of podcasts) {
      const episodesToCreate = [];
      const analyticsToCreate = [];
      
      for (let i = 1; i <= 6; i++) {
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
        const dailyAnalytics = generateDailyAnalyticsData(episode.id, pubDate);
        
        if (dailyAnalytics.length > 0) {
          const { error: analyticsError } = await supabase
            .from('daily_episode_analytics')
            .insert(dailyAnalytics);
            
          if (analyticsError) throw analyticsError;
        }
      }
    }

    return { success: true };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};
