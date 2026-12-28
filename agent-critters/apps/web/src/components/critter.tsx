import type { Critter as CritterStatus } from "@/api/generated/types.gen";

interface CritterProps {
  agent: CritterStatus;
  index: number;
}

const variantFor = (id: string): number => {
  let hash = 0;
  for (const character of id) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return hash % 4;
};

export const Critter = ({ agent, index }: CritterProps) => {
  const working = agent.status === "running";
  const variant = variantFor(agent.id);

  return (
    <li className="critter-item">
      <div
        className={`critter-scene critter-variant-${variant} ${working ? "critter-wheel-running" : "critter-wheel-sleeping"}`}
        aria-hidden="true"
      >
        <div className="critter-wheel" />
        <div
          className="critter-hamster"
          style={{ animationDelay: `${index * 90}ms` }}
        >
          <span className="critter-ear critter-ear-left" />
          <span className="critter-ear critter-ear-right" />
          <span className="critter-eye critter-eye-left" />
          <span className="critter-eye critter-eye-right" />
          <span className="critter-nose" />
          <span className="critter-tail" />
          <span className="critter-paw critter-paw-left" />
          <span className="critter-paw critter-paw-right" />
        </div>
        {working ? (
          <span className="critter-wheel-speed">&gt;&gt;</span>
        ) : (
          <span className="critter-stars">Z z</span>
        )}
      </div>
      <div className="critter-label">
        <p className="critter-name">{agent.name}</p>
        <p className="critter-status">
          {working
            ? "Running on wheel · worker running"
            : "Sleeping at the bottom · worker stopped"}
        </p>
      </div>
    </li>
  );
};
