import { useEffect, useRef } from "react";
import lottie from "lottie-web";
import animationData from "../../assets/animations/under-construction.json";

export default function UnderConstruction({
  titulo = "Estamos a preparar esta área",
  mensagem = "Estamos a desenvolver esta funcionalidade para proporcionar uma melhor experiência operacional.",
  badge = "EM DESENVOLVIMENTO",
}) {
  const animationContainer = useRef(null);

  useEffect(() => {
    if (!animationContainer.current) return;

    const anim = lottie.loadAnimation({
      container: animationContainer.current,
      renderer: "svg",
      loop: true,
      autoplay: true,
      animationData,
    });

    return () => {
      anim.destroy();
    };
  }, []);

  return (
    <div className="under-construction-card">
      <div
        ref={animationContainer}
        className="under-construction__animation"
        style={{ minHeight: "260px" }}
      />

      <h2>{titulo}</h2>

      <p>{mensagem}</p>

      {badge && <span className="under-construction__badge">{badge}</span>}
    </div>
  );
}
