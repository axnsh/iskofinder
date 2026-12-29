// {top::bottom} in a card is drawn as a stacked fraction
export default function Formula({ text }: { text: string }) {
  const parts = text.split(/\{(.*?)::(.*?)\}/);
  return (
    <span>{parts.map((p, i) => i % 3 === 0 ? p : i % 3 === 1 ? (
      <span key={i} className="mx-1 inline-flex flex-col items-center align-middle">
        <span className="border-b-2 border-current px-2 pb-1">{p}</span>
        <span className="px-2 pt-1">{parts[i + 1]}</span>
      </span>
    ) : null)}</span>
  );
}
