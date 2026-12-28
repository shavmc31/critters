import type { Critter as CritterStatus } from "@/api/generated/types.gen";

interface CritterProps {
  agent: CritterStatus;
  index: number;
}

export const Critter = ({ agent, index }: CritterProps) => {
  const boxing = agent.status === "running";

  return (
    <li className="critter-card">
      <div
        className={`critter-scene ${boxing ? "critter-boxing" : "critter-knocked-down"}`}
        aria-hidden="true"
      >
        <div
          className="critter-body"
          style={{ animationDelay: `${index * 90}ms` }}
        >
          <span className="critter-eye critter-eye-left" />
          <span className="critter-eye critter-eye-right" />
          <span className="critter-glove critter-glove-left" />
          <span className="critter-glove critter-glove-right" />
          <span className="critter-leg critter-leg-left" />
          <span className="critter-leg critter-leg-right" />
        </div>
        {boxing ? (
          <span className="critter-burst">POW!</span>
        ) : (
          <span className="critter-stars">★ ★</span>
        )}
      </div>
      <div className="critter-label">
        <p className="critter-name">{agent.name}</p>
        <p className="critter-status">
          {boxing ? "Boxing · worker running" : "Knocked down · worker stopped"}
        </p>
      </div>
    </li>
  );
};
