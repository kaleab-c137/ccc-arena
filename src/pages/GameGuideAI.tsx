import { useEffect, useState } from "react";
import { Icon } from "../components/ui/Icon";
import { PaymentButton } from "../components/ui/PaymentButton";
import { gamesService } from "../services/games";
import type { Game, IconName } from "../types";

export function GameGuideAI() {
  const [step, setStep] = useState(0);
  const [gamesList, setGamesList] = useState<Game[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedPace, setSelectedPace] = useState<string>("");
  const [selectedPlatform, setSelectedPlatform] = useState<string>("");

  useEffect(() => {
    gamesService.getAllGames().then(setGamesList);
  }, []);

  const choices = [
    ["Action", "RPG", "Strategy", "Sports"],
    ["Fast & competitive", "Relaxed & social", "Deep & story-driven", "Creative & open"],
    ["PC", "Mobile", "Console", "Any platform"],
  ];

  const handleChoice = (choice: string) => {
    if (step === 0) {
      setSelectedGenres([choice]);
    } else if (step === 1) {
      setSelectedPace(choice);
    } else if (step === 2) {
      setSelectedPlatform(choice);
    }
    setStep(Math.min(step + 1, 3));
  };

  const recommendedGames = gamesList.slice(0, 3);

  return (
    <div className="guide-page">
      <div className="guide-glow" />
      <div className="guide-orb">
        <Icon name="sparkles" size={38} />
      </div>
      <span>CCC ARENA · GAMEGUIDE AI</span>
      <h1>
        {step < 3
          ? ["What worlds pull you in?", "How do you like to play?", "Where do you play?"][step]
          : "Your matches are ready."}
      </h1>
      <p>
        {step < 3
          ? "Choose as many as you like. GameGuide learns what makes play meaningful to you."
          : "Based on your answers, these games fit your style, pace, and platform."}
      </p>
      {step < 3 ? (
        <>
          <div className="guide-progress">
            {[0, 1, 2].map((i) => (
              <i className={i <= step ? "active" : ""} key={i} />
            ))}
          </div>
          <div className="choice-grid">
            {choices[step].map((x, i) => (
              <button key={x} onClick={() => handleChoice(x)}>
                <span>0{i + 1}</span>
                <Icon name={["gamepad", "live", "compass", "trophy"][i] as IconName} size={25} />
                <b>{x}</b>
                <Icon name="arrow" />
              </button>
            ))}
          </div>
          <small>STEP {step + 1} OF 3 · YOU CAN CHANGE THIS LATER</small>
        </>
      ) : (
        <div className="recommendations">
          {recommendedGames.map((g, i) => (
            <article key={g.title}>
              <img src={g.image} alt="" />
              <div className="compatibility">
                {[96, 91, 87][i]}%<span>MATCH</span>
              </div>
              <small>{g.genre}</small>
              <h3>{g.title}</h3>
              <p>
                {
                  [
                    "Perfect for your competitive, team-focused playstyle.",
                    "Strong match for your pace and platform.",
                    "A fresh world with the depth you enjoy.",
                  ][i]
                }
              </p>
              <button>
                View game <Icon name="arrow" />
              </button>
              <PaymentButton item={g.title} />
            </article>
          ))}
        </div>
      )}{" "}
      {step === 3 && (
        <button
          className="ghost-btn"
          onClick={() => {
            setStep(0);
            setSelectedGenres([]);
            setSelectedPace("");
            setSelectedPlatform("");
          }}
        >
          Start over
        </button>
      )}
    </div>
  );
}
