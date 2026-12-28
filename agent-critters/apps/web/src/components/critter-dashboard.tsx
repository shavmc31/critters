import { useQuery } from "@tanstack/react-query";

import { Critter } from "@/components/critter";
import { crittersQuery } from "@/critters";

export const CritterDashboard = ({ appName }: { appName: string }) => {
  const { data, error, isLoading } = useQuery(crittersQuery);
  const agents = data?.agents ?? [];
  const rooms = new Map<string, typeof agents>();

  for (const agent of agents) {
    const project = agent.project || "Agent room";
    rooms.set(project, [...(rooms.get(project) ?? []), agent]);
  }

  return (
    <main className="critters-page">
      <header className="critters-header">
        <p className="critters-eyebrow">Agent arcade</p>
        <h1 className="critters-title">{appName}</h1>
        <p className="critters-subtitle">
          Each project gets its own room. Working critters run on wheels; stopped critters sleep at the bottom.
        </p>
      </header>

      {isLoading ? (
        <p className="critters-message">Loading critters…</p>
      ) : error ? (
        <p className="critters-message critters-error" role="alert">
          {error.message}
        </p>
      ) : data?.error ? (
        <p className="critters-message critters-error" role="alert">
          {data.error}
        </p>
      ) : agents.length === 0 ? (
        <div className="critters-empty">
          <p>No deployed agents found.</p>
          <p>Deploy or serve an agent in this workspace, then refresh.</p>
        </div>
      ) : (
        <div className="critter-rooms">
          {Array.from(rooms.entries()).map(([project, roomAgents]) => (
            <section className="critter-room" key={project} aria-label={`${project} room`}>
              <h2 className="critter-room-title">{project}</h2>
              <ul className="critter-grid">
                {roomAgents.map((agent, index) => (
                  <Critter key={agent.id} agent={agent} index={index} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <p className="critters-note">
        Worker status only, not active turns. Refreshes every 5 seconds.
      </p>
    </main>
  );
};
