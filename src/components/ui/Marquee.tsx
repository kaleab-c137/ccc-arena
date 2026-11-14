import { Icon } from "./Icon";

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row.map((item, i) => (
          <span key={i}>
            {item}
            <Icon name="spark" size={20} />
          </span>
        ))}
      </div>
    </div>
  );
}

