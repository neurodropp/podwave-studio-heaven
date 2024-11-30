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

const categories = ['Technology', 'Business', 'Education', 'Entertainment', 'Science', 'Arts'];
const languages = ['en', 'es', 'fr', 'de', 'it'];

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
          email: `publisher${i}@example.com`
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
        const { data: podcast, error: podcastError } = await supabase
          .from('podcasts')
          .insert({
            publisher_id: publisher.id,
            title: generateRandomTitle('Podcast'),
            description: description,
            short_description: description.substring(0, 150),
            author: `${publisher.name} Team`,
            category: categories[Math.floor(Math.random() * categories.length)],
            language: languages[Math.floor(Math.random() * languages.length)],
            explicit: Math.random() > 0.5,
            website: `https://podcast${i}.${publisher.website?.split('//')[1]}`
          })
          .select()
          .single();

        if (podcastError) throw podcastError;
        podcasts.push(podcast);
      }
    }

    // Step 3: Create 2 episodes for each podcast
    for (const podcast of podcasts) {
      const episodesToCreate = [];
      for (let i = 1; i <= 2; i++) {
        episodesToCreate.push({
          podcast_id: podcast.id,
          title: generateRandomTitle('Episode'),
          description: generateRandomDescription(),
          audio_url: `https://example.com/audio/${podcast.id}/episode${i}.mp3`,
          duration: Math.floor(Math.random() * 3600) + 600,
          episode_number: i,
          season_number: 1,
          publish_date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
          type: 'full',
          explicit: Math.random() > 0.5
        });
      }

      const { error: episodesError } = await supabase
        .from('episodes')
        .insert(episodesToCreate);

      if (episodesError) throw episodesError;
    }

    return { success: true };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};