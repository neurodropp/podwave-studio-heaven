import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';

export const seedDatabase = async () => {
  try {
    // Create test user
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert({
        id: uuidv4(),
        email: 'test@example.com',
        first_name: 'Test',
        last_name: 'User',
        password: 'hashedpassword123',
        timezone: 'UTC',
        preferred_language: 'en'
      })
      .select()
      .single();

    if (userError) throw userError;
    if (!user) throw new Error('Failed to create test user');

    // Create first publisher
    const { data: publisher1, error: pub1Error } = await supabase
      .from('publishers')
      .insert({
        user_id: user.id,
        name: 'Tech Talks',
        description: 'Latest in technology',
        website: 'https://techtalks.com'
      })
      .select()
      .single();

    if (pub1Error) throw pub1Error;
    if (!publisher1) throw new Error('Failed to create first publisher');

    // Create first podcast
    const { data: podcast1, error: pod1Error } = await supabase
      .from('podcasts')
      .insert({
        publisher_id: publisher1.id,
        title: 'Web Development Today',
        description: 'Modern web development practices',
        author: 'Tech Talks Team',
        category: 'Technology',
        language: 'en'
      })
      .select()
      .single();

    if (pod1Error) throw pod1Error;
    if (!podcast1) throw new Error('Failed to create first podcast');

    // Create second publisher
    const { data: publisher2, error: pub2Error } = await supabase
      .from('publishers')
      .insert({
        user_id: user.id,
        name: 'Science Weekly',
        description: 'Weekly science news and discoveries',
        website: 'https://scienceweekly.com'
      })
      .select()
      .single();

    if (pub2Error) throw pub2Error;
    if (!publisher2) throw new Error('Failed to create second publisher');

    // Create second podcast
    const { data: podcast2, error: pod2Error } = await supabase
      .from('podcasts')
      .insert({
        publisher_id: publisher2.id,
        title: 'Science Discoveries',
        description: 'Latest scientific breakthroughs',
        author: 'Science Weekly Team',
        category: 'Science',
        language: 'en'
      })
      .select()
      .single();

    if (pod2Error) throw pod2Error;
    if (!podcast2) throw new Error('Failed to create second podcast');

    // Create episodes
    const { error: episodeError } = await supabase
      .from('episodes')
      .insert([
        {
          podcast_id: podcast1.id,
          title: 'Introduction to React',
          description: 'Learn the basics of React',
          audio_url: 'https://example.com/audio1.mp3',
          duration: 1800,
          episode_number: 1,
          publish_date: new Date().toISOString(),
          type: 'full'
        },
        {
          podcast_id: podcast2.id,
          title: 'Latest Space Discoveries',
          description: 'Recent findings in astronomy',
          audio_url: 'https://example.com/audio2.mp3',
          duration: 2400,
          episode_number: 1,
          publish_date: new Date().toISOString(),
          type: 'full'
        }
      ]);

    if (episodeError) throw episodeError;

    return { success: true };
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};