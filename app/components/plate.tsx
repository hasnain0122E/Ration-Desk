/** A slip number or hidden CNIC in the same plate style everywhere, like a container code. */
export function Plate({ label, value, large = false }: { label: string; value: string; large?: boolean }) {
  return (
    <span className={large ? "plate large" : "plate"}>
      <span className="plate-k">{label}</span>
      <span className="plate-v">{value}</span>
    </span>
  );
}

/** SLIP-0001 shown as a plate. */
export function SlipPlate({ slip, large }: { slip: string; large?: boolean }) {
  const [label, number] = slip.split("-");
  return <Plate label={label} value={number} large={large} />;
}

/** An already hidden CNIC like 42101-*******-1. */
export function CnicPlate({ masked }: { masked: string }) {
  return <Plate label="CNIC" value={masked} />;
}
