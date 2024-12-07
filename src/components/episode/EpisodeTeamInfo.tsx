interface TeamMember {
  role: string;
  name: string;
  inherited?: boolean;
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
      if (episodeValue) {
        members.push({ role, name: episodeValue });
      } else if (podcastValue) {
        members.push({ role, name: podcastValue, inherited: true });
      }
    };

    // Add all possible team members, with podcast values as fallback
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
        {teamMembers.map(({ role, name, inherited }) => (
          <div key={role} className="space-y-1">
            <h3 className="font-medium text-sm text-gray-500">{role}</h3>
            <p className="text-gray-900">
              {name}
              {inherited && (
                <span className="ml-2 text-sm text-gray-500 italic">(inherited)</span>
              )}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};