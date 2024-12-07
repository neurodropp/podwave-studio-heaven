interface PodcastTeamInfoProps {
  podcast: {
    host?: string;
    editor?: string;
    producer?: string;
    sound_designer?: string;
    sound_engineer?: string;
    scriptwriter?: string;
  };
}

export const PodcastTeamInfo = ({ podcast }: PodcastTeamInfoProps) => {
  const teamMembers = [
    { role: 'Host', name: podcast.host },
    { role: 'Editor', name: podcast.editor },
    { role: 'Producer', name: podcast.producer },
    { role: 'Sound Designer', name: podcast.sound_designer },
    { role: 'Sound Engineer', name: podcast.sound_engineer },
    { role: 'Scriptwriter', name: podcast.scriptwriter },
  ].filter(member => member.name);

  if (teamMembers.length === 0) {
    return null;
  }

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-semibold mb-4">Team & Credits</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {teamMembers.map(({ role, name }) => (
          <div key={role} className="rounded-lg border bg-card p-6">
            <div className="text-sm text-gray-500">{role}</div>
            <div className="font-medium mt-1">{name}</div>
          </div>
        ))}
      </div>
    </div>
  );
};