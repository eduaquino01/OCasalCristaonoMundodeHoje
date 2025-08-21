/** @jsxImportSource @emotion/react */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const nextIndex = (i: number, len: number) => (i + 1) % len;
const prevIndex = (i: number, len: number) => (i - 1 + len) % len;

const slides = [
  { title: "ORAÇÃO – ALIMENTO E SUPORTE DA VIDA CONJUGAL", content: "Por Dudu Aquino e Jessica Martins", icon: "", logo: "https://i.imgur.com/ErRJt1p.jpeg" },
  { title: "ORAÇÃO: O ALIMENTO INVISÍVEL DO AMOR CONJUGAL", content: "Mais que palavras, é o que sustenta a união.", icon: "🕊️" },
  { title: "Quiz Rápido", content: "Qual dessas é uma forma de oração?", icon: "❓", quiz: { options: ["Corrida matinal", "Reclamação", "Contemplação", "Discussão conjugal"], answer: "Contemplação" } },
  { title: "O que é oração?", content: "Orar não é pedir.\nÉ confiar. É amar.\nÉ elevar juntos a alma a Deus.", icon: "🙏" },
  { title: "Por que orar juntos?", content: "Casais que oram juntos, permanecem juntos.\nA oração une onde o diálogo falha.", icon: "🤝" },
  { title: "Quiz Rápido", content: "Segundo o conteúdo, o que a oração faz com o casal?", icon: "🧠", quiz: { options: ["Causa distância", "Evita o casamento", "Fortalece a união", "Traz mais trabalho"], answer: "Fortalece a união" } },
  { title: "O modelo de oração", content: "Jesus nos ensinou: Pai Nosso.\nSimples. Poderoso. Insubstituível.\n(Mat. 6,9-13)", icon: "📖" },
  { title: "Oração como fortaleza", content: "Quando tudo balança, orar é resistir.\nCasais fortes ajoelham juntos antes de cair.", icon: "🛡️" },
  { title: "3 formas de orar", content: "• Vocal – Com palavras e corpo\n• Meditação – Silêncio que escuta\n• Contemplação – Presença sem pressa", icon: "📿" },
  { title: "Desafios comuns", content: "Cansaço. Distração. Rotina.\nTodo casal enfrenta isso. O segredo? Persistir.", icon: "⚠️" },
  { title: "Rotina espiritual", content: "• 5 minutos antes de dormir\n• Oração espontânea ao acordar\n• Missa juntos ao domingo\nSimples. Constante. Transformador.", icon: "⏰" },
  { title: "Reflexão provocativa", content: "Quando foi a última vez que vocês oraram juntos?\nSe a resposta te incomoda, é hora de recomeçar.", icon: "🪞" },
  { title: "Convite final", content: "Comecem hoje.\nEscolham um horário. Fechem os olhos.\nDigam juntos: ‘Senhor, guia nosso amor.’", icon: "🔥" },
  { title: "Agradecimento Final", content: `\nMuito obrigado por estarem conosco!\n\n📖 "O amor tudo sofre, tudo crê, tudo espera, tudo suporta." – 1 Coríntios 13:7\n\n📸 @dudu_aquino  ·  @jessicamartinsfa\n\n👇 Assista essa mensagem final:\n`, icon: "🎥", video: "https://www.youtube.com/embed/ws2NV4hGKIA?autoplay=1&rel=0&modestbranding=1&playsinline=1", image: "https://i.imgur.com/dd74TiJ.jpeg", trigger: "Shift" }
];

const slideTransition = {
  initial: { opacity: 0, x: 50 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -50 },
  transition: { duration: 0.4 }
};
const bgTransition = {
  initial: { scale: 1.1, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.98, opacity: 0 },
  transition: { duration: 1.0, ease: "easeInOut" }
};

export default function SlideShow() {
  const [index, setIndex] = useState(0);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [videoStarted, setVideoStarted] = useState(false);
  const [fsDenied, setFsDenied] = useState(false);
  const [pseudoFs, setPseudoFs] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const slide = slides[index];

  // Navegação por teclado e ações (Shift)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setIndex((p) => nextIndex(p, slides.length));
        setRevealAnswer(false);
        setVideoStarted(false);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setIndex((p) => prevIndex(p, slides.length));
        setRevealAnswer(false);
        setVideoStarted(false);
      } else if (e.key === "Shift") {
        // Shift revela respostas do quiz OU inicia o vídeo
        if (slide.quiz) setRevealAnswer(true);
        if (slide.video && slide.trigger === "Shift") setVideoStarted(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [index, slide]);

  // Sai do pseudo fullscreen se o fullscreen real for fechado
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) setPseudoFs(false);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullScreen = () => {
    setFsDenied(false);
    const el = rootRef.current || document.documentElement;
    const canFs = document.fullscreenEnabled && el && (el as any).requestFullscreen;
    if (!document.fullscreenElement && canFs) {
      Promise.resolve((el as any).requestFullscreen()).catch(() => {
        setFsDenied(true);
        setPseudoFs((v) => !v);
      });
    } else if (document.fullscreenElement) {
      Promise.resolve(document.exitFullscreen()).catch(() => {});
    } else {
      // fallback caso fullscreen esteja bloqueado
      setPseudoFs((v) => !v);
    }
  };

  // Dica de controles no rodapé que some após alguns segundos
  const [showHint, setShowHint] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 3500);
    return () => clearTimeout(t);
  }, [index]);

  // Progresso
  const progress = Math.round(((index + 1) / slides.length) * 100);

  return (
    <div
      ref={rootRef}
      className={`w-screen h-screen relative overflow-hidden ${pseudoFs ? "fixed inset-0 z-50" : ""}`}
      role="application"
      aria-label="Apresentação interativa"
    >
      {/* Botão de tela cheia */}
      <button
        onClick={toggleFullScreen}
        className="absolute top-4 right-4 z-20 px-3 py-2 bg-white/20 text-white rounded-lg shadow hover:bg-white/30 focus:outline-none focus:ring"
        aria-label="Alternar tela cheia"
        title="Tela cheia (⛶)"
      >
        ⛶
      </button>

      {/* Aviso de fallback */}
      {fsDenied && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-red-600 text-white text-xs px-3 py-1 rounded-md">
          Tela cheia bloqueada; modo ampliado ativado.
        </div>
      )}

      {/* Fundo */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`bg-${index}`}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://i.imgur.com/kGHadxe.png')" }}
          initial={bgTransition.initial}
          animate={bgTransition.animate}
          exit={bgTransition.exit}
          transition={bgTransition.transition}
          aria-hidden
        />
      </AnimatePresence>

      {/* Cartão do slide */}
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={slideTransition.initial}
          animate={slideTransition.animate}
          exit={slideTransition.exit}
          transition={slideTransition.transition}
          className="relative z-10 max-w-4xl mx-auto w-[92%] md:w-full space-y-4 bg-black/60 rounded-2xl p-6 md:p-8 shadow-2xl text-white text-center mt-10"
        >
          {/* Logo opcional */}
          {slide.logo && (
            <img src={slide.logo} alt="logo" className="h-20 md:h-24 mx-auto mb-2 rounded-xl" />
          )}

          {/* Título */}
          <h1 className="text-2xl md:text-3xl font-bold leading-snug">
            {slide.icon} {slide.title}
          </h1>

          {/* Imagem opcional */}
          {slide.image && (
            <img
              src={slide.image}
              alt="Slide"
              className="mx-auto max-h-96 rounded-xl shadow-xl object-contain"
              loading="lazy"
            />
          )}

          {/* Conteúdo */}
          <p className="whitespace-pre-wrap text-lg md:text-xl leading-relaxed">{slide.content}</p>

          {/* Quiz */}
          {slide.quiz && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-left">
              {slide.quiz.options.map((opt: string, i: number) => {
                const isAnswer = revealAnswer && opt === slide.quiz.answer;
                return (
                  <button
                    key={i}
                    className={`p-3 rounded-md border transition-colors ${
                      isAnswer ? "bg-green-600 border-green-400" : "bg-gray-800/80 border-white/10 hover:bg-gray-700/80"
                    }`}
                    aria-pressed={isAnswer}
                    onClick={() => setRevealAnswer(true)}
                  >
                    {opt}
                  </button>
                );
              })}
              {!revealAnswer && (
                <div className="col-span-full text-sm opacity-80 mt-1">
                  Pressione <kbd className="px-1 py-0.5 bg-white/20 rounded">Shift</kbd> para revelar a resposta.
                </div>
              )}
            </div>
          )}

          {/* Vídeo */}
          {slide.video && videoStarted && (
            <div className="mt-4">
              {/* playsinline e referrerPolicy ajudam no autoplay em mobile;
                  dica: se precisar autoplay garantido em iOS, acrescente &mute=1 na URL */}
              <iframe
                width="100%"
                height="420"
                src={slide.video}
                title="Vídeo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          )}

          {/* Rodapé com progresso e dica de teclas */}
          <div className="flex items-center justify-between text-xs md:text-sm opacity-80 pt-2">
            <span>{index + 1} / {slides.length}</span>
            <div className="flex-1 mx-3 h-1 bg-white/20 rounded">
              <div className="h-1 bg-white/80 rounded" style={{ width: `${progress}%` }} />
            </div>
            {showHint ? (
              <span className="inline-flex items-center gap-2">
                <span>← →</span>
                <span className="hidden md:inline">para navegar</span>
                <span className="mx-1">•</span>
                <kbd className="px-1 py-0.5 bg-white/20 rounded">Shift</kbd>
                <span className="hidden md:inline">{slide.quiz ? "revelar quiz" : slide.video ? "iniciar vídeo" : "ação"}</span>
              </span>
            ) : <span aria-hidden>&nbsp;</span>}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// Sanity checks
console.assert(nextIndex(0, 3) === 1);
console.assert(nextIndex(2, 3) === 0);
console.assert(prevIndex(0, 3) === 2);
console.assert(prevIndex(2, 3) === 1);
console.assert(nextIndex(4, 5) === 0);
console.assert(prevIndex(1, 2) === 0);
