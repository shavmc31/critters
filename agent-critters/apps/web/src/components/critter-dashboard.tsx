import { useQuery } from "@tanstack/react-query";

import { Critter } from "@/components/critter";
import { crittersQuery } from "@/critters";

export const CritterDashboard = ({ appName }: { appName: string }) => {
  const { data, error, isLoading } = useQuery(crittersQuery);
  const agents = data?.agents ?? [];

  return (
    <main className="critters-page">
      <header className="critters-header">
        <p className="critters-eyebrow">Agent arena</p>
        <h1 className="critters-title">{appName}</h1>
        <p className="critters-subtitle">
          Running agents box. Stopped agents get knocked down.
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
        <ul className="critter-grid">
          {agents.map((agent, index) => (
            <Critter key={agent.id} agent={agent} index={index} />
          ))}
        </ul>
      )}

      <p className="critters-note">
        Worker status only, not active turns. Refreshes every 5 seconds.
      </p>
    </main>
  );
};
