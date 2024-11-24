import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';

const generateRandomTitle = (type: string) => {
  const adjectives = ['Amazing', 'Incredible', 'Fascinating', 'Inspiring', 'Innovative'];
  const nouns = ['Journey', 'Story', 'Adventure', 'Discovery', 'Experience'];
  return `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${type} ${nouns[Math.floor(Math.random() * nouns.length)]}`;
};

const generateRandomDescription = () => {
  const intros = ['Explore', 'Discover', 'Journey through', 'Learn about', 'Dive into'];
  const topics = ['fascinating stories', 'incredible insights', 'amazing discoveries', 'inspiring journeys', 'innovative ideas'];
  const outros = ['in this exciting episode', 'as we explore together', 'in this unique series', 'with our amazing guests', 'through engaging discussions'];
  
  return `${intros[Math.floor(Math.random() * intros.length)]} ${topics[Math.floor(Math.random() * topics.length)]} ${outros[Math.floor(Math.random() * outros.length)]}`;
};

export const seedDatabase = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No authenticated user found');

    const publishers = [];
    const podcasts = [];
    const episodes = [];

    // Create 2 publishers
    for (let i = 1; i <= 2; i++) {
      const publisher = {
        id: uuidv4(),
        user_id: user.id,
        name: generateRandomTitle('Media'),
        description: generateRandomDescription(),
        website: `https://publisher${i}.example.com`
      };
      publishers.push(publisher);
    }

    // Insert publishers
    const { error: publishersError } = await supabase
      .from('publishers')
      .insert(publishers);

    if (publishersError) throw publishersError;

    // Create 2 podcasts for each publisher
    for (const publisher of publishers) {
      for (let i = 1; i <= 2; i++) {
        const podcast = {
          id: uuidv4(),
          publisher_id: publisher.id,
          title: generateRandomTitle('Podcast'),
          description: generateRandomDescription(),
          author: `${publisher.name} Team`,
          category: ['Technology', 'Business', 'Education', 'Entertainment'][Math.floor(Math.random() * 4)],
          language: 'en'
        };
        podcasts.push(podcast);
      }
    }

    // Insert podcasts
    const { error: podcastsError } = await supabase
      .from('podcasts')
      .insert(podcasts);

    if (podcastsError) throw podcastsError;

    // Create 6 episodes for each podcast
    for (const podcast of podcasts) {
      for (let i = 1; i <= 6; i++) {
        const episode = {
          id: uuidv4(),
          podcast_id: podcast.id,
          title: generateRandomTitle('Episode'),
          description: generateRandomDescription(),
          audio_url: `https://example.com/audio${i}.mp3`,
          duration: Math.floor(Math.random() * 3600) + 600, // 10-70 minutes
          episode_number: i,
          publish_date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(), // One day apart
          type: 'full'
        };
        episodes.push(episode);
      }
    }

    // Insert episodes
    const { error: episodesError } = await supabase
      .from('episodes')
      .insert(episodes);

    if (episodesError) throw episodesError;

    return { success: true };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};