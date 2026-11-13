import { Brand } from "../ui/Brand";

export function Footer() {
  return (
    <footer className="arena-footer">
      <div className="footer-top">
        <Brand />
        <p className="footer-tagline">Connect. Create. Compete.</p>
        <div className="footer-links">
          <a href="https://t.me/ccc_gaming" target="_blank" rel="noopener noreferrer">Telegram Channel</a>
          <span className="dot-sep">·</span>
          <span>Community Rules</span>
          <span className="dot-sep">·</span>
          <span>Tournament Terms</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 CCC Arena · Addis Ababa, Ethiopia · Built for competitive gamers.</span>
        <span className="footer-live-status">● Live in Addis</span>
      </div>
    </footer>
  );
}
