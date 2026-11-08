export interface BrandProps {
  compact?: boolean;
  onClick?: () => void;
}

export function Brand({ compact = false, onClick }: BrandProps) {
  return (
    <button className="brand" aria-label="CCC Arena home" onClick={onClick}>
      <span className="brand-mark">
        <i />
        <i />
        <i />
      </span>
      {!compact && (
        <span>
          <b>CCC</b>
          <small>ARENA</small>
        </span>
      )}
    </button>
  );
}
