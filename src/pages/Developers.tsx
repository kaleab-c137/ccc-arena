import { useEffect, useState } from "react";
import { IMG } from "../data";
import { Counter, Icon, PageHead, Spot } from "../components/ui";
import { useAuth } from "../hooks";
import { gamesService } from "../services";

function Spark({ points }: { points: number[] }) {
  const max = Math.max(...points);
  const d = points
    .map((p, i) => `${(i / (points.length - 1)) * 100},${40 - (p / max) * 36}`)
    .join(" ");
  return (
    <svg className="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={d} pathLength={1} />
    </svg>
  );
}

const STEPS = ["Game details", "Build upload", "Store page", "Review"] as const;

export function Developers({ openAuth }: { openAuth?: () => void }) {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    genre: "Action RPG",
    version: "1.0.0",
    file: "",
    blurb: "",
  });
  const [log, setLog] = useState([
    {
      v: "0.9.4",
      date: "12 Jun",
      note: "New Lalibela map, fixed save bug on laptops",
      status: "Live",
    },
    { v: "0.9.3", date: "28 May", note: "Amharic voice pack, controller support", status: "Live" },
  ]);

  useEffect(() => {
    if (!user) return;
    gamesService.getDeveloperGames(user.id).then((items) => {
      if (items.length > 0) {
        setLog(
          items.map((g) => ({
            v: "1.0",
            date: new Date(g.created_at).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
            }),
            note: `${g.title}: ${g.description}`,
            status:
              g.status === "published"
                ? "Live"
                : g.status === "pending_review"
                  ? "In review"
                  : "Draft",
          })),
        );
      }
    });
  }, [user]);

  const submit = async () => {
    if (!user) {
      openAuth?.();
      return;
    }
    setError("");
    setSubmitting(true);

    const { error: dbErr } = await gamesService.submitGame({
      developer_id: user.id,
      title: form.title.trim() || "Indie Game Title",
      genre: form.genre,
      description: form.blurb.trim(),
      cover_image: IMG.arcade,
      platforms: ["PC"],
      is_ethiopian_spotlight: true,
    });

    setSubmitting(false);
    if (dbErr) {
      setError(dbErr.message || "Failed to submit game build.");
      return;
    }

    setLog([
      {
        v: form.version,
        date: "Today",
        note: form.blurb || `${form.title || "New build"} submitted`,
        status: "In review",
      },
      ...log,
    ]);

    setStep(0);
    setForm({ ...form, title: "", file: "", blurb: "" });
  };

  return (
    <div className="page wrap">
      <PageHead
        index="10"
        kicker="Developer hub"
        title="Ship your game"
        accent="to Ethiopia"
        lead="A dashboard for indie studios across Ethiopia and Africa: submit builds, track versions and read what players say."
      />
      <div className="dev-stats">
        {[
          { k: "Impressions", v: 182400, pts: [8, 12, 10, 18, 22, 19, 28, 34] },
          { k: "Downloads", v: 12860, pts: [3, 5, 4, 7, 9, 8, 12, 15] },
          { k: "Community reviews", v: 940, pts: [1, 2, 2, 3, 5, 4, 6, 8] },
        ].map((s) => (
          <Spot key={s.k} className="stat">
            <small className="mono">{s.k} · 30 days</small>
            <b>
              <Counter to={s.v} />
            </b>
            <Spark points={s.pts} />
          </Spot>
        ))}
      </div>
      {error && (
        <p className="error" style={{ marginBottom: 16 }}>
          {error}
        </p>
      )}
      <div className="dev">
        <Spot className="submit">
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? "is-on" : i < step ? "is-done" : ""}>
                <span className="mono">
                  {i < step ? <Icon name="check" size={14} /> : `0${i + 1}`}
                </span>{" "}
                {s}
              </li>
            ))}
          </ol>
          <div className="submit__body" key={step}>
            {step === 0 && (
              <>
                <label className="field">
                  <span>Game title</span>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Kiros: Origins"
                  />
                </label>
                <label className="field">
                  <span>Genre</span>
                  <select
                    value={form.genre}
                    onChange={(e) => setForm({ ...form, genre: e.target.value })}
                  >
                    {["Action RPG", "Strategy", "Shooter", "Sports", "Puzzle", "Casual"].map(
                      (g) => (
                        <option key={g}>{g}</option>
                      ),
                    )}
                  </select>
                </label>
              </>
            )}
            {step === 1 && (
              <>
                <label className="field">
                  <span>Version</span>
                  <input
                    value={form.version}
                    onChange={(e) => setForm({ ...form, version: e.target.value })}
                  />
                </label>
                <label className="drop">
                  <Icon name="upload" size={26} />
                  <b>{form.file || "Choose a build file"}</b>
                  <small className="muted">.zip, .apk or .exe</small>
                  <input
                    type="file"
                    onChange={(e) => setForm({ ...form, file: e.target.files?.[0]?.name ?? "" })}
                  />
                </label>
              </>
            )}
            {step === 2 && (
              <label className="field">
                <span>What's new in this version</span>
                <textarea
                  rows={5}
                  value={form.blurb}
                  onChange={(e) => setForm({ ...form, blurb: e.target.value })}
                  placeholder="New map, Amharic subtitles, faster loading on phones"
                />
              </label>
            )}
            {step === 3 && (
              <dl className="review">
                <div>
                  <dt>Title</dt>
                  <dd>{form.title || "Untitled"}</dd>
                </div>
                <div>
                  <dt>Genre</dt>
                  <dd>{form.genre}</dd>
                </div>
                <div>
                  <dt>Version</dt>
                  <dd>{form.version}</dd>
                </div>
                <div>
                  <dt>Build</dt>
                  <dd>{form.file || "No file chosen"}</dd>
                </div>
              </dl>
            )}
          </div>
          <div className="submit__nav">
            <button
              className="btn btn--ghost btn--sm"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              Back
            </button>
            {step < 3 ? (
              <button className="btn btn--lime btn--sm" onClick={() => setStep(step + 1)}>
                Next step <Icon name="arrow" size={15} />
              </button>
            ) : (
              <button className="btn btn--lime btn--sm" disabled={submitting} onClick={submit}>
                {submitting ? "Submitting..." : "Submit for review"}
              </button>
            )}
          </div>
        </Spot>
        <div className="changelog">
          <h3 className="board__title">Changelog</h3>
          {log.map((l, idx) => (
            <div key={l.v + l.date + idx} className="log">
              <span className="mono lime">v{l.v}</span>
              <span>
                <b>{l.note}</b>
                <small className="muted">{l.date}</small>
              </span>
              <span className={`tag ${l.status === "Live" ? "tag--lime" : "tag--violet"}`}>
                {l.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Developers;
