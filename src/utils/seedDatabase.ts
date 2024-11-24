import { supabase } from '@/lib/supabase';
import { createUser, createPublisher, createPodcast, createEpisode } from '@/services/database';

const generateRandomDate = (start: Date, end: Date) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

export const seedDatabase = async () => {
  try {
    // Create user
    const { data: authUser, error: signUpError } = await supabase.auth.signUp({
      email: 'neurodrop@example.com',
      password: 'neurodrop',
    });

    if (signUpError) throw signUpError;

    const user = await createUser({
      email: 'neurodrop@example.com',
      first_name: 'Neuro',
      last_name: 'Drop',
      username: 'neurodrop',
      password: 'neurodrop',
      email_verified: true,
      active_status: true,
      timezone: 'UTC',
      preferred_language: 'en',
      last_login_at: new Date().toISOString(),
      profile_picture_url: '/placeholder.svg'
    });

    // Create publishers
    const publishers = await Promise.all([
      createPublisher({
        user_id: user.id,
        name: 'Mindscape Studios',
        description: 'Exploring the frontiers of neuroscience and consciousness',
        website: 'https://mindscape-studios.com',
        email: 'contact@mindscape-studios.com',
        logo_url: '/placeholder.svg'
      }),
      createPublisher({
        user_id: user.id,
        name: 'Brain Wave Media',
        description: 'Revolutionary insights into brain science and psychology',
        website: 'https://brainwave-media.com',
        email: 'info@brainwave-media.com',
        logo_url: '/placeholder.svg'
      })
    ]);

    // Create podcasts for each publisher
    for (const publisher of publishers) {
      const podcasts = await Promise.all([
        createPodcast({
          publisher_id: publisher.id,
          title: `${publisher.name} - Neural Networks Unveiled`,
          description: 'Deep dive into the fascinating world of neural networks',
          author: 'Dr. Neural Network',
          category: 'Technology',
          language: 'en',
          explicit: false,
          copyright: `© ${new Date().getFullYear()} ${publisher.name}`,
          website: publisher.website,
          cover_image_url: '/placeholder.svg'
        }),
        createPodcast({
          publisher_id: publisher.id,
          title: `${publisher.name} - Consciousness Explorer`,
          description: 'Exploring the mysteries of human consciousness',
          author: 'Prof. Mind Explorer',
          category: 'Science',
          language: 'en',
          explicit: false,
          copyright: `© ${new Date().getFullYear()} ${publisher.name}`,
          website: publisher.website,
          cover_image_url: '/placeholder.svg'
        })
      ]);

      // Create 6 episodes for each podcast
      for (const podcast of podcasts) {
        const episodePromises = Array.from({ length: 6 }, (_, i) => {
          const publishDate = generateRandomDate(
            new Date(2023, 0, 1),
            new Date()
          );

          return createEpisode({
            podcast_id: podcast.id,
            title: `Episode ${i + 1}: ${Math.random() > 0.5 ? 'Understanding' : 'Exploring'} ${
              Math.random() > 0.5 ? 'Deep Learning' : 'Brain Patterns'
            }`,
            description: `Episode ${i + 1} of our journey into the fascinating world of neuroscience and artificial intelligence.`,
            audio_url: `https://example.com/episodes/${podcast.id}/${i + 1}.mp3`,
            duration: Math.floor(Math.random() * 3600) + 1800, // Random duration between 30-90 minutes
            episode_number: i + 1,
            season_number: 1,
            publish_date: publishDate.toISOString(),
            type: 'full',
            explicit: false
          });
        });

        await Promise.all(episodePromises);
      }
    }

    return { success: true, message: 'Database seeded successfully' };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};