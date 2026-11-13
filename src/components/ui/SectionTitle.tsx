import { Icon } from "./Icon";

export interface SectionTitleProps {
  eyebrow?: string;
  title: string;
  action?: string;
  onAction?: () => void;
}

export function SectionTitle({ eyebrow, title, action, onAction }: SectionTitleProps) {
  return (
    <div className="section-head">
      <div>
        {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
        <h2 className="section-title">{title}</h2>
      </div>
      {action && (
        <button className="section-action-btn" onClick={onAction}>
          <span>{action}</span>
          <Icon name="arrow" size={14} />
        </button>
      )}
    </div>
  );
}
