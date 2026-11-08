import { Icon } from "./Icon";

export interface SectionTitleProps {
  eyebrow?: string;
  title: string;
  action?: string;
  onAction?: () => void;
}

export function SectionTitle({ eyebrow, title, action, onAction }: SectionTitleProps) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <small>{eyebrow}</small>}
        <h2>{title}</h2>
      </div>
      {action && (
        <button className="text-btn" onClick={onAction}>
          {action}
          <Icon name="arrow" size={15} />
        </button>
      )}
    </div>
  );
}
