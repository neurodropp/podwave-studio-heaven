interface TeamMember {
  role: string;
  name: string;
}

interface EpisodeTeamInfoProps {
  episode: {
    host?: string;
    editor?: string;
    producer?: string;
    guest?: string;
    sound_designer?: string;
    sound_engineer?: string;
    scriptwriter?: string;
  };
  podcast?: {
    host?: string;
    editor?: string;
    producer?: string;
    sound_designer?: string;
    sound_engineer?: string;
    scriptwriter?: string;
  };
}

export const EpisodeTeamInfo = ({ episode, podcast }: EpisodeTeamInfoProps) => {
  const getTeamMembers = (): TeamMember[] => {
    const members: TeamMember[] = [];

    // Helper function to add team member if either episode or podcast has the role
    const addMember = (role: string, episodeValue?: string, podcastValue?: string) => {
      const value = episodeValue || podcastValue;
      if (value) {
        members.push({ role, name: value });
      }
    };

    addMember('Host', episode.host, podcast?.host);
    addMember('Editor', episode.editor, podcast?.editor);
    addMember('Producer', episode.producer, podcast?.producer);
    if (episode.guest) {
      addMember('Guest', episode.guest);
    }
    addMember('Sound Designer', episode.sound_designer, podcast?.sound_designer);
    addMember('Sound Engineer', episode.sound_engineer, podcast?.sound_engineer);
    addMember('Scriptwriter', episode.scriptwriter, podcast?.scriptwriter);

    return members;
  };

  const teamMembers = getTeamMembers();

  if (teamMembers.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border bg-card p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold">Team & Credits</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {teamMembers.map(({ role, name }) => (
          <div key={role} className="space-y-1">
            <h3 className="font-medium text-sm text-gray-500">{role}</h3>
            <p className="text-gray-900">{name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};