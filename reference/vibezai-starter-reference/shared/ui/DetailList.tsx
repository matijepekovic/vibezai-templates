/** One labelled value of a record. */
export interface Detail {
  label: string;
  value: string;
}

interface DetailListProps {
  details: readonly Detail[];
}

const EMPTY_VALUE = "—";

/** Shows a record's values, each under its label. */
export function DetailList({ details }: DetailListProps) {
  return (
    <dl className="details">
      {details.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || EMPTY_VALUE}</dd>
        </div>
      ))}
    </dl>
  );
}
