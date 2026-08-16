"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useOrcamento, calcularTotal } from "@/lib/store";
import type { Ambiente } from "@/lib/tipos";

// ── TIPOS ──
interface SlideImage {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  naturalW?: number;
  naturalH?: number;
}

interface SlideData {
  id: string;
  type:
    | "cover"
    | "sumario"
    | "quemsomos"
    | "ambientes_lista"
    | "descricao"
    | "etapas"
    | "nossa_qualidade"
    | "opcionais"
    | "cronograma"
    | "acompanhamento"
    | "env"
    | "extra"
    | "blank"
    | "investimento"
    | "investimento_2"
    | "premium"
    | "master"
    | "pagamento"
    | "contato"
    | "agradecimento";
  ambientIndex?: number;
  ambientName: string;
  images: SlideImage[];
  coverBg?: string;
  svgTemplate?: string;
  customTitle?: string;
  customText?: string;
}

interface DragState {
  img: HTMLImageElement;
  zone: HTMLElement;
  ox: number;
  oy: number;
}

interface ResizeState {
  img: HTMLImageElement;
  zone: HTMLElement;
  dir: string;
  startX: number;
  startY: number;
  startL: number;
  startT: number;
  startW: number;
  startH: number;
}

// ── HELPERS ──
const IMG_MIN = 80;

function generateId() {
  return "s-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
}

function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

// ── FOTOS padrão para apresentação ──
const FOTOS_APRESENTACAO: Record<string, string> = {
  cozinha: "/imagens-apresenta/pdf-cozinha.png",
  sala: "/imagens-apresenta/pdf-sala-estar.png",
  estar: "/imagens-apresenta/pdf-sala-estar.png",
  quarto: "/imagens-apresenta/pdf-dormitorio-master.png",
  dormitorio: "/imagens-apresenta/pdf-dormitorio-master.png",
  "dormitório": "/imagens-apresenta/pdf-dormitorio-master.png",
  closet: "/imagens-apresenta/pdf-closet.png",
  "escritório": "/imagens-apresenta/pdf-home-office.png",
  escritorio: "/imagens-apresenta/pdf-home-office.png",
  "home office": "/imagens-apresenta/pdf-home-office.png",
  banheiro: "/imagens-apresenta/pdf-banheiro.png",
  lavabo: "/imagens-apresenta/pdf-lavabo-alt.png",
  lavanderia: "/imagens-apresenta/pdf-lavanderia.png",
  gourmet: "/imagens-apresenta/pdf-area-gourmet.png",
  varanda: "/imagens-apresenta/pdf-area-gourmet.png",
  jantar: "/imagens-apresenta/pdf-sala-jantar.png",
  casal: "/imagens-apresenta/pdf-dormitorio-casal.png",
  filho: "/imagens-apresenta/pdf-dormitorio-filho.png",
  despensa: "/imagens-apresenta/pdf-despensa-alt.png",
  corredor: "/imagens-apresenta/pdf-corredor-alt.png",
  "suite master": "/imagens-apresenta/pdf-suite-master-alt.png",
  "suíte master": "/imagens-apresenta/pdf-suite-master-alt.png",
  "suíte": "/imagens-apresenta/pdf-suite-master-alt.png",
  suite: "/imagens-apresenta/pdf-suite-master-alt.png",
};

function fotoApresentacaoParaAmbiente(nome: string): string {
  const n = (nome || "").toLowerCase();
  for (const [key, url] of Object.entries(FOTOS_APRESENTACAO)) {
    if (n.includes(key)) return url;
  }
  return "/imagens-apresenta/pdf-ambiente-variacao.png";
}

// ── BUILD INICIAL DOS 17 SLIDES MASTER ──
function buildInitialSlides(ambientes: Ambiente[], clienteNome: string): SlideData[] {
  const slides: SlideData[] = [];

  // 01. Capa
  slides.push({
    id: "slide-01-capa",
    type: "cover",
    ambientName: clienteNome || "Capa Principal",
    images: [],
    svgTemplate: "/templates-svg/01-capa.svg",
    coverBg: "/imagens-ambientes/pdf-capa-generica.jpg",
  });

  // 02. Sumário
  slides.push({
    id: "slide-02-sumario",
    type: "sumario",
    ambientName: "Sumário Executivo",
    images: [],
    svgTemplate: "/templates-svg/02-sumario.svg",
  });

  // 03. Quem Somos
  slides.push({
    id: "slide-03-quemsomos",
    type: "quemsomos",
    ambientName: "Quem Somos & Diferenciais",
    images: [],
    svgTemplate: "/templates-svg/03-quem-somos.svg",
  });

  // 04. Ambientes Contemplados
  slides.push({
    id: "slide-04-ambientes",
    type: "ambientes_lista",
    ambientName: "Ambientes Contemplados",
    images: [],
    svgTemplate: "/templates-svg/04-ambientes-contemplados.svg",
  });

  // 05. Descrição do Projeto
  slides.push({
    id: "slide-05-descricao",
    type: "descricao",
    ambientName: "Descrição do Projeto",
    images: [
      {
        src: "/imagens-ambientes/pdf-sala-estar.jpg",
        x: 0,
        y: 0,
        w: 600,
        h: 400,
      },
    ],
    svgTemplate: "/templates-svg/05-descricao-projeto.svg",
  });

  // 06. Etapas de Execução
  slides.push({
    id: "slide-06-etapas",
    type: "etapas",
    ambientName: "Etapas de Execução",
    images: [],
    svgTemplate: "/templates-svg/06-etapas-execucao.svg",
  });

  // 07. Nossa Qualidade
  slides.push({
    id: "slide-07-qualidade",
    type: "nossa_qualidade",
    ambientName: "Nossa Qualidade",
    images: [
      {
        src: "/imagens-apresenta/pdf-cozinha.png",
        x: 0,
        y: 0,
        w: 1120,
        h: 520,
      },
    ],
    svgTemplate: "/templates-svg/07-nossa-qualidade.svg",
  });

  // 08. Opcionais Essenciais
  slides.push({
    id: "slide-08-opcionais",
    type: "opcionais",
    ambientName: "Opcionais Essenciais",
    images: [
      {
        src: "/imagens-apresenta/pdf-sala-estar.png",
        x: 0,
        y: 0,
        w: 1120,
        h: 520,
      },
    ],
    svgTemplate: "/templates-svg/08-opcionais-essenciais.svg",
  });

  // 09. Cronograma das Etapas
  slides.push({
    id: "slide-09-cronograma",
    type: "cronograma",
    ambientName: "Cronograma das Etapas",
    images: [
      {
        src: "/imagens-apresenta/pdf-dormitorio-master.png",
        x: 0,
        y: 0,
        w: 1120,
        h: 520,
      },
    ],
    svgTemplate: "/templates-svg/09-cronograma-etapas.svg",
  });

  // 10. Acompanhamento da Execução
  slides.push({
    id: "slide-10-acompanhamento",
    type: "acompanhamento",
    ambientName: "Acompanhamento da Execução",
    images: [
      {
        src: "/imagens-apresenta/pdf-suite-master-alt.png",
        x: 0,
        y: 0,
        w: 1120,
        h: 520,
      },
    ],
    svgTemplate: "/templates-svg/10-acompanhamento-execucao.svg",
  });

  // Slides dinâmicos dedicados para cada ambiente adicional cadastrado no orçamento
  ambientes.forEach((amb, idx) => {
    const fotoSrc = fotoApresentacaoParaAmbiente(amb.nome);
    slides.push({
      id: `slide-custom-amb-${amb.id}`,
      type: "env",
      ambientIndex: idx,
      ambientName: amb.nome || `Ambiente ${idx + 1}`,
      images: [
        { src: fotoSrc, x: 0, y: 0, w: 1120, h: 520 },
      ],
    });
  });

  // 11. Investimento 1
  slides.push({
    id: "slide-11-investimento",
    type: "investimento",
    ambientName: "Investimento Comercial",
    images: [],
    svgTemplate: "/templates-svg/11-investimento-1.svg",
  });

  // 12. Investimento 2 (se houver muitos ambientes)
  if (ambientes.length > 5) {
    slides.push({
      id: "slide-12-investimento-2",
      type: "investimento_2",
      ambientName: "Investimento (Continuação)",
      images: [],
      svgTemplate: "/templates-svg/12-investimento-2.svg",
    });
  }

  // 13. Linha Premium
  slides.push({
    id: "slide-13-premium",
    type: "premium",
    ambientName: "Linha Premium",
    images: [],
    svgTemplate: "/templates-svg/13-linha-premium.svg",
  });

  // 14. Linha Master
  slides.push({
    id: "slide-14-master",
    type: "master",
    ambientName: "Linha Master",
    images: [],
    svgTemplate: "/templates-svg/14-linha-master.svg",
  });

  // 15. Forma de Pagamento
  slides.push({
    id: "slide-15-pagamento",
    type: "pagamento",
    ambientName: "Forma de Pagamento",
    images: [],
    svgTemplate: "/templates-svg/15-forma-pagamento.svg",
  });

  // 16. Contato
  slides.push({
    id: "slide-16-contato",
    type: "contato",
    ambientName: "Contato & Atendimento",
    images: [
      {
        src: "/imagens-ambientes/pdf-dormitorio-master.jpg",
        x: 0,
        y: 0,
        w: 500,
        h: 400,
      },
    ],
    svgTemplate: "/templates-svg/16-contato.svg",
  });

  // 17. Agradecimento Final
  slides.push({
    id: "slide-17-agradecimento",
    type: "agradecimento",
    ambientName: "Agradecimento Final",
    images: [
      {
        src: "/imagens-ambientes/pdf-cozinha.jpg",
        x: 0,
        y: 0,
        w: 450,
        h: 600,
      },
    ],
    svgTemplate: "/templates-svg/17-agradecimento-final.svg",
  });

  return slides;
}

// ── COMPONENTE PRINCIPAL ──

export default function ApresentacaoContent() {
  const { cliente, ambientes } = useOrcamento();
  const dataOrcamento = new Date().toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  const [slides, setSlides] = useState<SlideData[]>([]);
  const [selectedSlideId, setSelectedSlideId] = useState<string>("slide-01-capa");
  const [viewMode, setViewMode] = useState<"vetorial" | "studio">("vetorial");

  // Estado para Drag e Resize de Imagens
  const dragStateRef = useRef<DragState | null>(null);
  const resizeStateRef = useRef<ResizeState | null>(null);

  // Inicialização dos slides
  useEffect(() => {
    setSlides(buildInitialSlides(ambientes, cliente.nome));
  }, [ambientes, cliente.nome]);

  // Aplicar imagem ajustada a uma zona de foto
  const applyImageToZone = useCallback(
    (zone: HTMLElement, imgData: SlideImage, slideId: string, imgIdx: number) => {
      const img = zone.querySelector<HTMLImageElement>("img.slide-photo");
      if (!img) return;

      img.src = imgData.src;
      img.onload = () => {
        const zw = zone.clientWidth || 1120;
        const zh = zone.clientHeight || 520;
        const nw = img.naturalWidth || 1200;
        const nh = img.naturalHeight || 800;

        let w = imgData.w;
        let h = imgData.h;
        let x = imgData.x;
        let y = imgData.y;

        if (w === 0 || h === 0) {
          const scale = Math.max(zw / nw, zh / nh);
          w = nw * scale;
          h = nh * scale;
          x = (zw - w) / 2;
          y = (zh - h) / 2;

          setSlides((prev) =>
            prev.map((s) =>
              s.id === slideId
                ? {
                    ...s,
                    images: s.images.map((im, i) =>
                      i === imgIdx
                        ? { ...im, x, y, w, h, naturalW: nw, naturalH: nh }
                        : im
                    ),
                  }
                : s
            )
          );
        }

        img.style.width = w + "px";
        img.style.height = h + "px";
        img.style.left = x + "px";
        img.style.top = y + "px";
      };
    },
    []
  );

  // Handler de mouse para Drag e Resize
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (dragStateRef.current) {
        const { img, zone, ox, oy } = dragStateRef.current;
        const rect = zone.getBoundingClientRect();
        const nx = e.clientX - rect.left - ox;
        const ny = e.clientY - rect.top - oy;
        img.style.left = nx + "px";
        img.style.top = ny + "px";
      }

      if (resizeStateRef.current) {
        const {
          img,
          zone,
          dir,
          startX,
          startY,
          startL,
          startT,
          startW,
          startH,
        } = resizeStateRef.current;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let nl = startL;
        let nt = startT;
        let nw = startW;
        let nh = startH;

        if (dir.includes("e")) nw = Math.max(IMG_MIN, startW + dx);
        if (dir.includes("s")) nh = Math.max(IMG_MIN, startH + dy);
        if (dir.includes("w")) {
          const potW = startW - dx;
          if (potW >= IMG_MIN) {
            nl = startL + dx;
            nw = potW;
          }
        }
        if (dir.includes("n")) {
          const potH = startH - dy;
          if (potH >= IMG_MIN) {
            nt = startT + dy;
            nh = potH;
          }
        }

        img.style.left = nl + "px";
        img.style.top = nt + "px";
        img.style.width = nw + "px";
        img.style.height = nh + "px";
      }
    };

    const handleMouseUp = () => {
      if (dragStateRef.current) {
        const { img, zone } = dragStateRef.current;
        const slideId = zone.getAttribute("data-slide-id");
        const imgIdx = parseInt(zone.getAttribute("data-img-idx") || "0", 10);
        const x = parseFloat(img.style.left) || 0;
        const y = parseFloat(img.style.top) || 0;

        if (slideId) {
          setSlides((prev) =>
            prev.map((s) =>
              s.id === slideId
                ? {
                    ...s,
                    images: s.images.map((im, i) =>
                      i === imgIdx ? { ...im, x, y } : im
                    ),
                  }
                : s
            )
          );
        }
        dragStateRef.current = null;
      }

      if (resizeStateRef.current) {
        const { img, zone } = resizeStateRef.current;
        const slideId = zone.getAttribute("data-slide-id");
        const imgIdx = parseInt(zone.getAttribute("data-img-idx") || "0", 10);
        const x = parseFloat(img.style.left) || 0;
        const y = parseFloat(img.style.top) || 0;
        const w = parseFloat(img.style.width) || 0;
        const h = parseFloat(img.style.height) || 0;

        if (slideId) {
          setSlides((prev) =>
            prev.map((s) =>
              s.id === slideId
                ? {
                    ...s,
                    images: s.images.map((im, i) =>
                      i === imgIdx ? { ...im, x, y, w, h } : im
                    ),
                  }
                : s
            )
          );
        }
        resizeStateRef.current = null;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  // Adicionar Slide Vazio
  const handleAddSlide = () => {
    const newSlide: SlideData = {
      id: generateId(),
      type: "blank",
      ambientName: "Novo Slide",
      images: [],
      customTitle: "TÍTULO DO SLIDE",
      customText: "Insira aqui o texto ou conteúdo deste slide...",
    };
    setSlides((prev) => [...prev, newSlide]);
    setTimeout(() => {
      document.getElementById(newSlide.id)?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  // Remover Slide
  const handleRemoveSlide = (slideId: string) => {
    setSlides((prev) => prev.filter((s) => s.id !== slideId));
  };

  // Upload de Imagem de Fundo (Capa)
  const handleCoverBgUpload = (e: React.ChangeEvent<HTMLInputElement>, slideId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      setSlides((prev) =>
        prev.map((s) => (s.id === slideId ? { ...s, coverBg: src } : s))
      );
    };
    reader.readAsDataURL(file);
  };

  // Upload de Imagem em Zona de Foto
  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    slideId: string,
    imgIdx: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      setSlides((prev) =>
        prev.map((s) =>
          s.id === slideId
            ? {
                ...s,
                images: s.images.map((im, i) =>
                  i === imgIdx
                    ? { ...im, src, x: 0, y: 0, w: 0, h: 0 }
                    : im
                ),
              }
            : s
        )
      );
    };
    reader.readAsDataURL(file);
  };

  const totalCalculado = calcularTotal(ambientes);

  return (
    <div className="apresentacao-root">
      {/* ── TOOLBAR DE CONTROLES ── */}
      <header className="apresentacao-toolbar no-print">
        <div className="toolbar-left">
          <div className="toolbar-brand">
            <span className="brand-title">EXPLAN</span>
            <span className="brand-subtitle">Proposta Comercial Oficial</span>
          </div>
        </div>

        <div className="toolbar-center">
          <div className="quick-jump">
            <label htmlFor="slide-select">Ir para slide:</label>
            <select
              id="slide-select"
              value={selectedSlideId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedSlideId(id);
                document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {slides.map((s, idx) => (
                <option key={s.id} value={s.id}>
                  {String(idx + 1).padStart(2, "0")} - {s.ambientName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="toolbar-right">
          <button
            type="button"
            className="btn-toolbar btn-secondary"
            onClick={handleAddSlide}
          >
            + Slide Vazio
          </button>
          <button
            type="button"
            className="btn-toolbar btn-primary"
            onClick={() => window.print()}
          >
            🖨️ Exportar PDF / Imprimir
          </button>
          <a href="/painel" className="btn-toolbar btn-neutral">
            ← Painel
          </a>
        </div>
      </header>

      {/* ── CONTAINER DOS SLIDES (16:9 WIDESCREEN) ── */}
      <main className="apresentacao-container">
        {slides.map((slide, sIdx) => {
          return (
            <section
              key={slide.id}
              id={slide.id}
              className="slide-wrapper"
              data-slide-type={slide.type}
            >
              <div className="slide-top-meta no-print">
                <span className="slide-num-pill">
                  {String(sIdx + 1).padStart(2, "0")}
                </span>
                <span className="slide-title-tag">{slide.ambientName}</span>

                {slide.type === "cover" && (
                  <label className="slide-action-btn">
                    <span>Trocar foto de fundo</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handleCoverBgUpload(e, slide.id)}
                    />
                  </label>
                )}

                {slide.type === "blank" && (
                  <button
                    type="button"
                    className="slide-action-btn btn-danger"
                    onClick={() => handleRemoveSlide(slide.id)}
                  >
                    Excluir Slide
                  </button>
                )}
              </div>

              {/* ── CORPO DO SLIDE 16:9 ── */}
              <div className="slide-box">
                {slide.svgTemplate ? (
                  <div className="slide-vector-container">
                    {/* Imagem de Fundo Customizada na Capa (se houver upload) */}
                    {slide.type === "cover" && slide.coverBg && slide.coverBg !== "/imagens-ambientes/pdf-capa-generica.jpg" && (
                      <div
                        className="custom-cover-bg"
                        style={{ backgroundImage: `url(${slide.coverBg})` }}
                      >
                        <div className="custom-cover-gradient"></div>
                      </div>
                    )}

                    {/* SVG Base Original em Vetor 1440x810 */}
                    <img
                      src={slide.svgTemplate}
                      alt={slide.ambientName}
                      className="slide-vector-art"
                      draggable={false}
                    />

                    {/* 01. SLOT DA CAPA: CLIENTE & DATA */}
                    {slide.type === "cover" && cliente.nome && (
                      <div className="svg-slot slot-cover-client">
                        <span className="slot-client-name">{cliente.nome.toUpperCase()}</span>
                      </div>
                    )}

                    {/* 04. SLOT DE AMBIENTES CONTEMPLADOS */}
                    {slide.type === "ambientes_lista" && ambientes.length > 0 && (
                      <div className="svg-slot slot-ambientes-list">
                        <div className="slot-ambientes-header">Ambientes contemplados:</div>
                        <ul className="slot-ambientes-ul">
                          {ambientes.map((amb) => (
                            <li key={amb.id}>
                              <span className="slot-dot">✦</span>
                              <span className="slot-amb-name">{amb.nome}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* 05. SLOT DO RENDER NO CONCEITO DO PROJETO */}
                    {slide.type === "descricao" && (
                      <div
                        className="svg-slot slot-desc-photo photo-zone"
                        data-slide-id={slide.id}
                        data-img-idx="0"
                        onMouseDown={(e) => {
                          const img = e.currentTarget.querySelector<HTMLImageElement>("img.slide-photo");
                          if (img) {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const ox = e.clientX - rect.left - (parseFloat(img.style.left) || 0);
                            const oy = e.clientY - rect.top - (parseFloat(img.style.top) || 0);
                            dragStateRef.current = { img, zone: e.currentTarget, ox, oy };
                          }
                        }}
                      >
                        <img
                          src={slide.images[0]?.src || "/imagens-ambientes/pdf-sala-estar.jpg"}
                          alt="Render Descrição"
                          className="slide-photo"
                        />
                        <div className="photo-actions no-print">
                          <label className="photo-btn">
                            📷 Trocar Foto
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: "none" }}
                              onChange={(e) => handleImageUpload(e, slide.id, 0)}
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {/* 11. SLOT DE INVESTIMENTO & TOTAL */}
                    {slide.type === "investimento" && (
                      <>
                        {ambientes.length > 0 && (
                          <div className="svg-slot slot-inv-table">
                            <div className="slot-inv-rows">
                              {ambientes.slice(0, 6).map((amb) => (
                                <div key={amb.id} className="slot-inv-row">
                                  <span className="slot-inv-name">{amb.nome}</span>
                                  <span className="slot-inv-dots"></span>
                                  <span className="slot-inv-val">
                                    {amb.total ? formatarMoeda(amb.total) : "R$ 0,00"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="svg-slot slot-inv-total">
                          <div className="slot-total-label">INVESTIMENTO TOTAL</div>
                          <div className="slot-total-value">
                            {formatarMoeda(totalCalculado)}
                          </div>
                          <div className="slot-total-badge">✓ Garantia de 5 anos inclusa</div>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  /* ── MODO STUDIO / RENDER EDITORIAL HTML ── */
                  <div className="slide-studio-container">
                    {/* SLIDE 01: CAPA */}
                    {slide.type === "cover" && (
                      <div
                        className="studio-slide slide-cover-theme"
                        style={{
                          backgroundImage: `url(${slide.coverBg || "/imagens-ambientes/pdf-capa-generica.jpg"})`,
                        }}
                      >
                        <div className="cover-overlay-gradient"></div>
                        <div className="cover-content">
                          <div className="mobile-pill-badge">
                            GIRE O CELULAR PARA UMA MELHOR EXPERIÊNCIA!
                          </div>
                          <div className="cover-logo-wrap">
                            <img
                              src="/pdf-assets/img_p1_43_2653x197.png"
                              alt="Explan Móveis Planejados"
                              className="cover-logo-img"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = "none";
                              }}
                            />
                            <div className="cover-logo-fallback">explan</div>
                          </div>
                          <div className="cover-divider-tag">
                            <span className="divider-line"></span>
                            <span className="divider-text">B E M - V I N D O</span>
                            <span className="divider-line"></span>
                          </div>
                          <h1 className="cover-main-title">
                            PROPOSTA DE MÓVEIS PLANEJADOS
                          </h1>
                          <div className="cover-client-box">
                            {cliente.nome || "CLIENTE EXCLUSIVO"}
                          </div>
                          <div className="cover-date-footer">
                            {dataOrcamento.toUpperCase()}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 02: SUMÁRIO */}
                    {slide.type === "sumario" && (
                      <div className="studio-slide slide-cream-theme sumario-layout">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">
                            PROPOSTA DE MÓVEIS PLANEJADOS
                          </span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="sumario-body">
                          <h2 className="sumario-title">
                            <span className="gold-bar"></span> SUMÁRIO
                          </h2>
                          <div className="sumario-grid">
                            <div className="sumario-col">
                              {[
                                { t: "QUEM SOMOS", p: "03" },
                                { t: "AMBIENTES CONTEMPLADOS", p: "04" },
                                { t: "DESCRIÇÃO DO PROJETO", p: "05" },
                                { t: "ETAPAS DE EXECUÇÃO", p: "06" },
                                { t: "NOSSA QUALIDADE", p: "07" },
                                { t: "OPCIONAIS ESSENCIAIS", p: "08" },
                                { t: "CRONOGRAMA DAS ETAPAS", p: "09" },
                                { t: "ACOMPANHAMENTO DA EXECUÇÃO", p: "10" },
                              ].map((it, idx) => (
                                <div key={idx} className="sumario-item">
                                  <span className="item-text">{it.t}</span>
                                  <span className="item-dots"></span>
                                  <span className="item-page">{it.p}</span>
                                </div>
                              ))}
                            </div>
                            <div className="sumario-col">
                              {[
                                { t: "INVESTIMENTO", p: "11" },
                                { t: "PROJETOS 3D & RENDERS", p: "12" },
                                { t: "LINHA PREMIUM", p: "13" },
                                { t: "LINHA MASTER", p: "14" },
                                { t: "FORMA DE PAGAMENTO", p: "15" },
                                { t: "CONTATO", p: "16" },
                                { t: "AGRADECIMENTO FINAL", p: "17" },
                              ].map((it, idx) => (
                                <div key={idx} className="sumario-item">
                                  <span className="item-text">{it.t}</span>
                                  <span className="item-dots"></span>
                                  <span className="item-page">{it.p}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="slide-footer-bar">
                          <span>EXPLAN MÓVEIS PLANEJADOS — GOIÂNIA / GO</span>
                          <span>02</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 03: QUEM SOMOS */}
                    {slide.type === "quemsomos" && (
                      <div className="studio-slide slide-dark-theme quemsomos-layout">
                        <div className="slide-header-bar dark">
                          <span className="header-subtitle">
                            NOSSA HISTÓRIA E COMPROMISSO
                          </span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="quemsomos-body">
                          <h2 className="quemsomos-quote">
                            ESCUTA CUIDADOSA E SOLUÇÕES PENSADAS PARA CADA ROTINA.
                          </h2>
                          <div className="quemsomos-grid">
                            <div className="qs-card">
                              <h3>NOSSA HISTÓRIA</h3>
                              <p>
                                Em Goiânia, transformamos escolhas complexas em projetos
                                claros, inteligentes e bem conduzidos.
                              </p>
                            </div>
                            <div className="qs-card">
                              <h3>NOSSOS DIFERENCIAIS</h3>
                              <p>
                                Arquitetos, engenheiros e designers acompanhando de perto
                                cada etapa da criação à instalação.
                              </p>
                            </div>
                            <div className="qs-card">
                              <h3>QUALIDADE</h3>
                              <p>
                                Escritório, showroom e fábrica própria de ponta para maior
                                controle, precisão e acabamento impecável.
                              </p>
                            </div>
                            <div className="qs-card">
                              <h3>ATENDIMENTO & PÓS-VENDA</h3>
                              <p>
                                Garantia de 5 anos com suporte contínuo, transparência e
                                segurança jurídica em todo o contrato.
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="slide-footer-bar dark">
                          <span>EXPLAN — EXCELÊNCIA EM MARCENARIA SOB MEDIDA</span>
                          <span>03</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 04: AMBIENTES CONTEMPLADOS & ESCOPO */}
                    {slide.type === "ambientes_lista" && (
                      <div className="studio-slide slide-cream-theme escopo-layout">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">ESCOPO DO PROJETO</span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="escopo-body">
                          <div className="escopo-grid">
                            <div className="escopo-card">
                              <h3>Ambientes contemplados:</h3>
                              <ul>
                                {ambientes.length > 0 ? (
                                  ambientes.map((amb) => (
                                    <li key={amb.id}>✦ {amb.nome}</li>
                                  ))
                                ) : (
                                  <>
                                    <li>✦ 02 Quartos</li>
                                    <li>✦ 01 Suíte Master</li>
                                    <li>✦ Hall + Sala de Estar</li>
                                    <li>✦ Sala de Jantar integrada à Cozinha</li>
                                    <li>✦ 01 Banheiro Social</li>
                                    <li>✦ 01 Área de Serviço</li>
                                    <li>✦ Varanda Gourmet</li>
                                  </>
                                )}
                              </ul>
                            </div>
                            <div className="escopo-card">
                              <h3>O que está incluído:</h3>
                              <ul>
                                <li>✓ Caderno Técnico completo</li>
                                <li>✓ Projeto executivo para fabricação</li>
                                <li>✓ Preparação do ambiente antes da instalação</li>
                                <li>✓ Execução de todos os móveis planejados</li>
                                <li>✓ Instalação completa da iluminação dos móveis</li>
                                <li>✓ Limpeza e organização após a montagem</li>
                                <li>✓ Garantia de 5 anos</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                        <div className="slide-footer-bar">
                          <span>EXPLAN MÓVEIS PLANEJADOS</span>
                          <span>04</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 05: DESCRIÇÃO DO PROJETO */}
                    {slide.type === "descricao" && (
                      <div className="studio-slide slide-cream-theme split-desc-layout">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">CONCEITO ARQUITETÔNICO</span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="split-desc-body">
                          <div className="desc-text-col">
                            <p>
                              Trata-se de um projeto residencial de móveis planejados de alto
                              padrão, contemplando ambientes integrados com foco em ergonomia,
                              estética refinada e aproveitamento inteligente de cada espaço.
                            </p>
                            <p>
                              O projeto de marcenaria contempla o desenvolvimento dos móveis
                              de cada ambiente, considerando o fluxo interno, a rotina dos
                              moradores e a integração entre os espaços, buscando equilíbrio
                              entre estética, funcionalidade e acabamento impecável.
                            </p>
                          </div>
                          <div
                            className="desc-photo-col photo-zone"
                            data-slide-id={slide.id}
                            data-img-idx="0"
                            onMouseDown={(e) => {
                              const img = e.currentTarget.querySelector<HTMLImageElement>("img.slide-photo");
                              if (img) {
                                const rect = e.currentTarget.getBoundingClientRect();
                                const ox = e.clientX - rect.left - (parseFloat(img.style.left) || 0);
                                const oy = e.clientY - rect.top - (parseFloat(img.style.top) || 0);
                                dragStateRef.current = { img, zone: e.currentTarget, ox, oy };
                              }
                            }}
                          >
                            <img
                              src={slide.images[0]?.src || "/imagens-ambientes/pdf-sala-estar.jpg"}
                              alt="Render Descrição"
                              className="slide-photo"
                            />
                            <div className="photo-actions no-print">
                              <label className="photo-btn">
                                📷 Trocar
                                <input
                                  type="file"
                                  accept="image/*"
                                  style={{ display: "none" }}
                                  onChange={(e) => handleImageUpload(e, slide.id, 0)}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                        <div className="slide-footer-bar">
                          <span>EXPLAN MÓVEIS PLANEJADOS</span>
                          <span>05</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 06: ETAPAS DE EXECUÇÃO */}
                    {slide.type === "etapas" && (
                      <div className="studio-slide slide-cream-theme etapas-layout">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">METODOLOGIA EXPLAN</span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="etapas-body">
                          <h2 className="etapas-title">ETAPAS DA EXECUÇÃO</h2>
                          <div className="etapas-grid-7">
                            {[
                              { n: "01", t: "Briefing", d: "Alinhamento de necessidades e desejos do cliente." },
                              { n: "02", t: "Caderno Técnico", d: "Detalhamento milimétrico para fabricação." },
                              { n: "03", t: "Aprovação", d: "Conferência e validação final com o cliente." },
                              { n: "04", t: "Checklist Local", d: "Vistoria prévia de pontos elétricos e alvenaria." },
                              { n: "05", t: "Preparação", d: "Proteção completa de pisos com salva-piso." },
                              { n: "06", t: "Execução", d: "Fabricação computadorizada e montagem especializada." },
                              { n: "07", t: "Entrega & Garantia", d: "Vistoria final e certificado de 5 anos." },
                            ].map((st, i) => (
                              <div key={i} className="etapa-card">
                                <div className="etapa-num">{st.n}</div>
                                <div className="etapa-h">{st.t}</div>
                                <div className="etapa-d">{st.d}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="slide-footer-bar">
                          <span>EXPLAN MÓVEIS PLANEJADOS</span>
                          <span>06</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDES DE RENDERS POR AMBIENTE (ENV) */}
                    {(slide.type === "env" ||
                      slide.type === "nossa_qualidade" ||
                      slide.type === "opcionais" ||
                      slide.type === "cronograma" ||
                      slide.type === "acompanhamento") && (
                      <div className="studio-slide slide-cream-theme render-layout">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">PROPOSTA DE MÓVEIS PLANEJADOS</span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div
                          className="render-viewport photo-zone"
                          data-slide-id={slide.id}
                          data-img-idx="0"
                          onMouseDown={(e) => {
                            const img = e.currentTarget.querySelector<HTMLImageElement>("img.slide-photo");
                            if (img) {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const ox = e.clientX - rect.left - (parseFloat(img.style.left) || 0);
                              const oy = e.clientY - rect.top - (parseFloat(img.style.top) || 0);
                              dragStateRef.current = { img, zone: e.currentTarget, ox, oy };
                            }
                          }}
                        >
                          <img
                            src={slide.images[0]?.src || "/imagens-apresenta/pdf-sala-estar.png"}
                            alt={slide.ambientName}
                            className="slide-photo"
                          />
                          <div className="photo-actions no-print">
                            <label className="photo-btn">
                              📷 Trocar Foto / Render
                              <input
                                type="file"
                                accept="image/*"
                                style={{ display: "none" }}
                                onChange={(e) => handleImageUpload(e, slide.id, 0)}
                              />
                            </label>
                          </div>
                        </div>
                        <div className="render-caption-bar">
                          <span className="caption-ambient">{slide.ambientName.toUpperCase()}</span>
                          <span className="caption-brand">EXPLAN MÓVEIS PLANEJADOS</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 11/12: INVESTIMENTO */}
                    {(slide.type === "investimento" || slide.type === "investimento_2") && (
                      <div className="studio-slide slide-cream-theme investimento-layout">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">PROPOSTA COMERCIAL</span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="inv-body">
                          <h2 className="inv-title">INVESTIMENTO</h2>
                          <div className="inv-table-wrap">
                            {ambientes.map((amb) => (
                              <div key={amb.id} className="inv-row">
                                <div className="inv-row-name">{amb.nome}</div>
                                <div className="inv-row-dots"></div>
                                <div className="inv-row-price">
                                  {amb.total ? formatarMoeda(amb.total) : "R$ XX.XXX"}
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="inv-total-box">
                            <span className="total-label">INVESTIMENTO TOTAL:</span>
                            <span className="total-val">{formatarMoeda(totalCalculado)}</span>
                          </div>
                        </div>
                        <div className="slide-footer-bar">
                          <span>EXPLAN MÓVEIS PLANEJADOS</span>
                          <span>11</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 13: LINHA PREMIUM */}
                    {slide.type === "premium" && (
                      <div className="studio-slide slide-cream-theme specs-layout">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">ESPECIFICAÇÕES TÉCNICAS</span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="specs-body">
                          <h2>LINHA PREMIUM</h2>
                          <p className="specs-sub">Equilíbrio perfeito entre custo, sofisticação e durabilidade.</p>
                          <div className="specs-grid-8">
                            {["Ferragens Häfele com amortecimento", "MDF 15 mm estrutural", "Aplicativo de acompanhamento", "Seguro durante toda a execução", "Preparação com salva-piso", "Garantia de 5 anos", "ART do responsável técnico", "Parcelamento facilitado"].map((item, idx) => (
                              <div key={idx} className="spec-card">
                                <span className="spec-icon">✦</span>
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="slide-footer-bar">
                          <span>EXPLAN MÓVEIS PLANEJADOS</span>
                          <span>13</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 14: LINHA MASTER */}
                    {slide.type === "master" && (
                      <div className="studio-slide slide-cream-theme specs-layout master-theme">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">ESPECIFICAÇÕES TÉCNICAS SUPERIORES</span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="specs-body">
                          <h2>LINHA MASTER</h2>
                          <p className="specs-sub">A máxima expressão em engenharia e tecnologia para marcenaria sob medida.</p>
                          <div className="specs-grid-8">
                            {["Ferragens Blum austríacas", "MDF 18 mm robusto em caixas e portas", "Pré-montagem completa na fábrica", "Controle de qualidade milimétrico", "Seguro total da obra", "ART do responsável técnico", "Preparação avançada do local", "Garantia total de 5 anos"].map((item, idx) => (
                              <div key={idx} className="spec-card master">
                                <span className="spec-icon">★</span>
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="slide-footer-bar">
                          <span>EXPLAN MÓVEIS PLANEJADOS</span>
                          <span>14</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 15: FORMA DE PAGAMENTO */}
                    {slide.type === "pagamento" && (
                      <div className="studio-slide slide-cream-theme pagamento-layout">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">CONDIÇÕES COMERCIAIS</span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="pag-body">
                          <h2>FORMA DE PAGAMENTO</h2>
                          <p className="pag-sub">O investimento é distribuído de forma transparente acompanhando cada marco do projeto.</p>
                          <div className="pag-milestones-6">
                            {[
                              { m: "1", t: "Assinatura do Contrato", d: "Início do desenvolvimento executivo." },
                              { m: "2", t: "Aprovação do Caderno Técnico", d: "Validação milimétrica pelo cliente." },
                              { m: "3", t: "Início da Fabricação", d: "Corte e usinagem computadorizada." },
                              { m: "4", t: "Durante a Execução", d: "Avanço da produção e pré-montagem." },
                              { m: "5", t: "Início da Instalação", d: "Equipe especializada no local." },
                              { m: "6", t: "Entrega e Vistoria Final", d: "Certificado de entrega e garantia 5 anos." },
                            ].map((st, i) => (
                              <div key={i} className="pag-card">
                                <div className="pag-num">{st.m}</div>
                                <div className="pag-t">{st.t}</div>
                                <div className="pag-d">{st.d}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="slide-footer-bar">
                          <span>EXPLAN MÓVEIS PLANEJADOS</span>
                          <span>15</span>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 16: CONTATO */}
                    {slide.type === "contato" && (
                      <div className="studio-slide slide-cream-theme split-contato-layout">
                        <div className="contato-photo-side">
                          <img src="/imagens-ambientes/pdf-dormitorio-master.jpg" alt="Explan Contato" />
                        </div>
                        <div className="contato-info-side">
                          <div className="manifesto-box">
                            <p>
                              Projetos pensados para além do agora. A Explan conduz cada escolha
                              com clareza, precisão e atenção aos detalhes, transformando ambientes
                              em espaços que fazem sentido para a vida.
                            </p>
                          </div>
                          <div className="contato-details">
                            <h3>EXPLAN MÓVEIS PLANEJADOS</h3>
                            <p>Goiânia — GO</p>
                            <p>Atendimento exclusivo com hora marcada</p>
                            <p className="contato-phone">(62) 99999-0000</p>
                            <p className="contato-web">explanmoveisplanejados.com.br</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SLIDE 17: AGRADECIMENTO FINAL */}
                    {slide.type === "agradecimento" && (
                      <div className="studio-slide slide-dark-theme split-agradece-layout">
                        <div className="agradece-info-side">
                          <h2 className="agradece-title">OBRIGADO!</h2>
                          <p className="agradece-text">
                            Agradecemos a confiança em nosso trabalho. Estamos à disposição para
                            conduzir cada etapa do seu projeto com clareza, cuidado e transparência.
                          </p>
                          <p className="agradece-sub">
                            Esperamos em breve transformar suas escolhas em um ambiente pensado para
                            além do agora.
                          </p>
                          <div className="agradece-signature">
                            <strong>ATENCIOSAMENTE, EQUIPE EXPLAN</strong>
                            <span>QUALIDADE, TRANSPARÊNCIA E EXCELÊNCIA NA EXECUÇÃO</span>
                          </div>
                        </div>
                        <div className="agradece-photo-side">
                          <img src="/imagens-ambientes/pdf-cozinha.jpg" alt="Explan Entrega" />
                        </div>
                      </div>
                    )}

                    {/* SLIDE EM BRANCO */}
                    {slide.type === "blank" && (
                      <div className="studio-slide slide-cream-theme blank-layout">
                        <div className="slide-header-bar">
                          <span className="header-subtitle">EXPLAN MÓVEIS PLANEJADOS</span>
                          <span className="header-logo-mini">explan</span>
                        </div>
                        <div className="blank-body">
                          <input
                            type="text"
                            defaultValue={slide.customTitle}
                            className="blank-title-input"
                            placeholder="Título do Slide"
                          />
                          <textarea
                            defaultValue={slide.customText}
                            className="blank-text-area"
                            placeholder="Insira o texto descritivo..."
                          />
                        </div>
                        <div className="slide-footer-bar">
                          <span>EXPLAN MÓVEIS PLANEJADOS</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </main>

      {/* ── ESTILOS CSS EMBUTIDOS DE ALTA PRECISÃO ── */}
      <style jsx global>{`
        .apresentacao-root {
          background-color: #12130e;
          min-height: 100vh;
          font-family: 'Archivo', sans-serif;
          color: #212121;
          padding-bottom: 60px;
        }

        /* TOOLBAR */
        .apresentacao-toolbar {
          position: sticky;
          top: 0;
          z-index: 1000;
          background: rgba(30, 31, 22, 0.95);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(235, 230, 221, 0.12);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 28px;
          color: #ebe6dd;
        }
        .toolbar-left {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .toolbar-brand .brand-title {
          font-weight: 800;
          font-size: 17px;
          letter-spacing: 0.12em;
          color: #ebe6dd;
          display: block;
        }
        .toolbar-brand .brand-subtitle {
          font-size: 11px;
          color: rgba(235, 230, 221, 0.6);
          letter-spacing: 0.05em;
        }
        .view-mode-toggle {
          display: flex;
          background: rgba(0, 0, 0, 0.4);
          border: 1px solid rgba(235, 230, 221, 0.15);
          border-radius: 6px;
          padding: 2px;
          gap: 2px;
        }
        .mode-btn {
          border: none;
          background: transparent;
          color: rgba(235, 230, 221, 0.7);
          font-size: 12px;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .mode-btn.active {
          background: #6b8e5e;
          color: #ffffff;
          box-shadow: 0 2px 8px rgba(107, 142, 94, 0.4);
        }
        .quick-jump {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: rgba(235, 230, 221, 0.8);
        }
        .quick-jump select {
          background: #2b2c1f;
          color: #ebe6dd;
          border: 1px solid rgba(235, 230, 221, 0.2);
          border-radius: 4px;
          padding: 6px 12px;
          font-size: 12px;
          cursor: pointer;
          outline: none;
        }
        .toolbar-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .btn-toolbar {
          border: none;
          padding: 7px 16px;
          font-size: 12px;
          font-weight: 600;
          border-radius: 5px;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .btn-primary {
          background: #6b8e5e;
          color: #ffffff;
        }
        .btn-primary:hover {
          background: #55724b;
        }
        .btn-secondary {
          background: rgba(235, 230, 221, 0.12);
          color: #ebe6dd;
          border: 1px solid rgba(235, 230, 221, 0.2);
        }
        .btn-secondary:hover {
          background: rgba(235, 230, 221, 0.2);
        }
        .btn-neutral {
          background: #ffffff;
          color: #212121;
        }

        /* APRESENTACAO CONTAINER */
        .apresentacao-container {
          max-width: 1160px;
          margin: 24px auto;
          display: flex;
          flex-direction: column;
          gap: 40px;
          padding: 0 16px;
        }
        .slide-wrapper {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .slide-top-meta {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 4px;
        }
        .slide-num-pill {
          background: rgba(235, 230, 221, 0.15);
          color: #ebe6dd;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 4px;
        }
        .slide-title-tag {
          font-size: 13px;
          font-weight: 600;
          color: rgba(235, 230, 221, 0.85);
        }
        .slide-action-btn {
          margin-left: auto;
          background: rgba(235, 230, 221, 0.1);
          color: rgba(235, 230, 221, 0.9);
          border: 1px solid rgba(235, 230, 221, 0.2);
          font-size: 11px;
          padding: 4px 10px;
          border-radius: 4px;
          cursor: pointer;
        }
        .slide-action-btn.btn-danger {
          background: rgba(192, 57, 43, 0.3);
          border-color: #c0392b;
          color: #ff9999;
        }

        /* SLIDE BOX 16:9 */
        .slide-box {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          background: #ebe6dd;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
        }

        /* MODO VETORIAL */
        .slide-vector-container {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        .slide-vector-art {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          user-select: none;
          pointer-events: none;
        }
        /* SLOTS CIRÚRGICOS SOBRE O SVG VETORIAL */
        .svg-slot {
          position: absolute;
          z-index: 10;
          pointer-events: auto;
        }

        /* 01. Capa: Cliente */
        .slot-cover-client {
          top: 67.5%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: rgba(30, 31, 22, 0.75);
          border: 1px solid rgba(235, 230, 221, 0.4);
          padding: 8px 36px;
          border-radius: 6px;
          backdrop-filter: blur(8px);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
          pointer-events: none;
        }
        .slot-client-name {
          color: #ffffff;
          font-size: clamp(13px, 1.3vw, 18px);
          font-weight: 700;
          letter-spacing: 0.16em;
          white-space: nowrap;
        }

        /* 04. Ambientes Contemplados */
        .slot-ambientes-list {
          top: 25%;
          left: 7.8%;
          width: 39.5%;
          height: 61%;
          background: #ffffff;
          border-radius: 6px;
          padding: 24px 28px;
          box-shadow: 0 2px 12px rgba(65, 66, 47, 0.08);
          overflow-y: auto;
        }
        .slot-ambientes-header {
          font-size: 15px;
          font-weight: 700;
          color: #41422f;
          margin-bottom: 14px;
          border-bottom: 2px solid #6b8e5e;
          padding-bottom: 6px;
        }
        .slot-ambientes-ul {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .slot-ambientes-ul li {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          color: #212121;
        }
        .slot-dot {
          color: #9f7a55;
        }

        /* 05. Descrição: Render */
        .slot-desc-photo {
          top: 22.5%;
          left: 50.8%;
          width: 41.2%;
          height: 64%;
          border-radius: 6px;
          overflow: hidden;
          background: #d8d4cc;
        }

        /* 11. Investimento: Tabela & Total */
        .slot-inv-table {
          top: 28%;
          left: 7.8%;
          width: 48%;
          height: 52%;
          background: #ebe6dd;
          padding: 10px 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .slot-inv-rows {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .slot-inv-row {
          display: flex;
          align-items: baseline;
          font-size: 13px;
          color: #212121;
        }
        .slot-inv-name {
          font-weight: 600;
        }
        .slot-inv-dots {
          flex: 1;
          border-bottom: 1px dotted rgba(0, 0, 0, 0.3);
          margin: 0 10px;
        }
        .slot-inv-val {
          font-weight: 700;
          color: #9f7a55;
          white-space: nowrap;
        }
        .slot-inv-total {
          top: 28%;
          left: 60.5%;
          width: 31.5%;
          height: 38%;
          background: #41422f;
          color: #ffffff;
          border-radius: 8px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          box-shadow: 0 8px 24px rgba(65, 66, 47, 0.3);
        }
        .slot-total-label {
          font-size: 11px;
          letter-spacing: 0.14em;
          color: rgba(235, 230, 221, 0.7);
          font-weight: 700;
          margin-bottom: 6px;
        }
        .slot-total-value {
          font-size: 26px;
          font-weight: 800;
          color: #e5b984;
          margin-bottom: 8px;
        }
        .slot-total-badge {
          font-size: 11px;
          color: #a3c997;
          font-weight: 600;
        }

        /* MODO STUDIO */
        .slide-studio-container {
          width: 100%;
          height: 100%;
          position: relative;
        }
        .studio-slide {
          width: 100%;
          height: 100%;
          position: relative;
          display: flex;
          flex-direction: column;
        }
        .slide-cream-theme {
          background-color: #ebe6dd;
          color: #212121;
        }
        .slide-dark-theme {
          background-color: #2e2f21;
          color: #ebe6dd;
        }
        .slide-cover-theme {
          background-size: cover;
          background-position: center;
          position: relative;
        }
        .cover-overlay-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(20, 21, 15, 0.4) 0%,
            rgba(20, 21, 15, 0.75) 60%,
            rgba(20, 21, 15, 0.92) 100%
          );
        }
        .cover-content {
          position: relative;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          padding: 40px;
          text-align: center;
        }
        .mobile-pill-badge {
          background: rgba(255, 255, 255, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.3);
          color: #ffffff;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          padding: 6px 18px;
          border-radius: 20px;
          margin-bottom: 24px;
          backdrop-filter: blur(6px);
        }
        .cover-logo-img {
          height: 48px;
          object-fit: contain;
          margin-bottom: 20px;
          filter: brightness(0) invert(1);
        }
        .cover-logo-fallback {
          font-size: 38px;
          font-weight: 800;
          letter-spacing: 0.15em;
          color: #ffffff;
          margin-bottom: 12px;
        }
        .cover-divider-tag {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 14px;
        }
        .cover-divider-tag .divider-line {
          width: 40px;
          height: 1px;
          background: #9f7a55;
        }
        .cover-divider-tag .divider-text {
          font-size: 12px;
          letter-spacing: 0.25em;
          color: #e5b984;
          font-weight: 600;
        }
        .cover-main-title {
          font-size: clamp(20px, 2.8vw, 36px);
          font-weight: 800;
          letter-spacing: 0.12em;
          color: #ffffff;
          margin-bottom: 28px;
        }
        .cover-client-box {
          border: 1px solid rgba(235, 230, 221, 0.4);
          background: rgba(0, 0, 0, 0.3);
          padding: 10px 32px;
          border-radius: 6px;
          color: #ffffff;
          font-weight: 700;
          letter-spacing: 0.15em;
          font-size: 15px;
          margin-bottom: 20px;
        }
        .cover-date-footer {
          font-size: 12px;
          letter-spacing: 0.18em;
          color: rgba(235, 230, 221, 0.6);
        }

        /* HEADER E FOOTER BARS */
        .slide-header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px 44px 12px 44px;
          border-bottom: 1px solid rgba(65, 66, 47, 0.1);
        }
        .slide-header-bar.dark {
          border-bottom-color: rgba(235, 230, 221, 0.15);
        }
        .header-subtitle {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: #9f7a55;
        }
        .slide-header-bar.dark .header-subtitle {
          color: #e5b984;
        }
        .header-logo-mini {
          font-size: 18px;
          font-weight: 800;
          letter-spacing: 0.1em;
          color: #41422f;
        }
        .slide-header-bar.dark .header-logo-mini {
          color: #ebe6dd;
        }
        .slide-footer-bar {
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 44px 20px 44px;
          font-size: 10px;
          letter-spacing: 0.12em;
          color: rgba(65, 66, 47, 0.6);
          border-top: 1px solid rgba(65, 66, 47, 0.08);
        }
        .slide-footer-bar.dark {
          color: rgba(235, 230, 221, 0.5);
          border-top-color: rgba(235, 230, 221, 0.1);
        }

        /* SUMÁRIO */
        .sumario-body {
          padding: 30px 44px;
          flex: 1;
        }
        .sumario-title {
          font-size: 26px;
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #212121;
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 28px;
        }
        .gold-bar {
          width: 4px;
          height: 24px;
          background: #9f7a55;
          display: inline-block;
        }
        .sumario-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
        }
        .sumario-col {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .sumario-item {
          display: flex;
          align-items: baseline;
          font-size: 12px;
          color: #333;
          font-weight: 600;
          letter-spacing: 0.05em;
        }
        .sumario-item .item-dots {
          flex: 1;
          border-bottom: 1px dotted rgba(0, 0, 0, 0.25);
          margin: 0 8px;
        }
        .sumario-item .item-page {
          font-weight: 700;
          color: #9f7a55;
        }

        /* QUEM SOMOS */
        .quemsomos-body {
          padding: 30px 44px;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .quemsomos-quote {
          font-size: 22px;
          font-weight: 700;
          color: #ffffff;
          letter-spacing: 0.04em;
          line-height: 1.4;
          margin-bottom: 28px;
        }
        .quemsomos-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }
        .qs-card {
          background: rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(235, 230, 221, 0.12);
          border-radius: 6px;
          padding: 16px 20px;
        }
        .qs-card h3 {
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #e5b984;
          margin-bottom: 6px;
        }
        .qs-card p {
          font-size: 12px;
          line-height: 1.5;
          color: rgba(235, 230, 221, 0.85);
        }

        /* ESCOPO & AMBIENTES */
        .escopo-body {
          padding: 30px 44px;
          flex: 1;
        }
        .escopo-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 28px;
          height: 100%;
        }
        .escopo-card {
          background: #ffffff;
          border-radius: 8px;
          padding: 24px;
          box-shadow: 0 4px 16px rgba(65, 66, 47, 0.06);
        }
        .escopo-card h3 {
          font-size: 16px;
          font-weight: 700;
          color: #41422f;
          margin-bottom: 16px;
          border-bottom: 2px solid #6b8e5e;
          padding-bottom: 8px;
        }
        .escopo-card ul {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-size: 13px;
          color: #444;
        }

        /* SPLIT DESCRIÇÃO */
        .split-desc-body {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 28px;
          padding: 24px 44px;
          flex: 1;
        }
        .desc-text-col {
          display: flex;
          flex-direction: column;
          gap: 16px;
          font-size: 13px;
          line-height: 1.6;
          color: #333;
          justify-content: center;
        }
        .photo-zone {
          position: relative;
          background: #d8d4cc;
          border-radius: 6px;
          overflow: hidden;
          cursor: grab;
        }
        .photo-zone:active {
          cursor: grabbing;
        }
        .slide-photo {
          position: absolute;
          top: 0;
          left: 0;
          user-select: none;
          max-width: none;
        }
        .photo-actions {
          position: absolute;
          bottom: 12px;
          right: 12px;
          z-index: 20;
        }
        .photo-btn {
          background: rgba(30, 31, 22, 0.85);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.3);
          font-size: 11px;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: 4px;
          cursor: pointer;
          backdrop-filter: blur(4px);
        }

        /* ETAPAS DA EXECUÇÃO */
        .etapas-body {
          padding: 24px 44px;
          flex: 1;
        }
        .etapas-title {
          font-size: 20px;
          font-weight: 800;
          letter-spacing: 0.1em;
          color: #41422f;
          margin-bottom: 20px;
        }
        .etapas-grid-7 {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 10px;
        }
        .etapa-card {
          background: #ffffff;
          border-radius: 6px;
          padding: 14px 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
        }
        .etapa-num {
          width: 32px;
          height: 32px;
          background: #9f7a55;
          color: #ffffff;
          font-weight: 800;
          font-size: 12px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 10px;
        }
        .etapa-h {
          font-size: 11px;
          font-weight: 700;
          color: #212121;
          margin-bottom: 6px;
        }
        .etapa-d {
          font-size: 9.5px;
          line-height: 1.35;
          color: #666;
        }

        /* RENDERS POR AMBIENTE */
        .render-layout {
          display: flex;
          flex-direction: column;
        }
        .render-viewport {
          flex: 1;
          margin: 0 44px 12px 44px;
        }
        .render-caption-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 44px 16px 44px;
          font-size: 11px;
          letter-spacing: 0.1em;
        }
        .caption-ambient {
          font-weight: 800;
          color: #41422f;
        }
        .caption-brand {
          color: #9f7a55;
          font-weight: 600;
        }

        /* INVESTIMENTO */
        .inv-body {
          padding: 30px 44px;
          flex: 1;
        }
        .inv-title {
          font-size: 24px;
          font-weight: 800;
          color: #41422f;
          letter-spacing: 0.08em;
          margin-bottom: 24px;
        }
        .inv-table-wrap {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 28px;
        }
        .inv-row {
          display: flex;
          align-items: baseline;
          font-size: 13px;
        }
        .inv-row-name {
          font-weight: 600;
        }
        .inv-row-dots {
          flex: 1;
          border-bottom: 1px dotted rgba(0, 0, 0, 0.2);
          margin: 0 10px;
        }
        .inv-row-price {
          font-weight: 700;
          color: #9f7a55;
        }
        .inv-total-box {
          background: #41422f;
          color: #ffffff;
          padding: 20px 28px;
          border-radius: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .total-label {
          font-size: 13px;
          letter-spacing: 0.1em;
          font-weight: 700;
        }
        .total-val {
          font-size: 24px;
          font-weight: 800;
          color: #e5b984;
        }

        /* SPECS LINHA PREMIUM / MASTER */
        .specs-body {
          padding: 24px 44px;
          flex: 1;
        }
        .specs-body h2 {
          font-size: 24px;
          font-weight: 800;
          color: #41422f;
          letter-spacing: 0.08em;
        }
        .specs-sub {
          font-size: 13px;
          color: #666;
          margin-bottom: 20px;
        }
        .specs-grid-8 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
        }
        .spec-card {
          background: #ffffff;
          border-radius: 6px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          color: #333;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }
        .spec-icon {
          color: #9f7a55;
          font-size: 16px;
        }
        .spec-card.master .spec-icon {
          color: #6b8e5e;
        }

        /* FORMA DE PAGAMENTO */
        .pag-body {
          padding: 24px 44px;
          flex: 1;
        }
        .pag-body h2 {
          font-size: 24px;
          font-weight: 800;
          color: #41422f;
          letter-spacing: 0.08em;
        }
        .pag-sub {
          font-size: 13px;
          color: #666;
          margin-bottom: 24px;
        }
        .pag-milestones-6 {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 12px;
        }
        .pag-card {
          background: #ffffff;
          border-radius: 6px;
          padding: 16px 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .pag-num {
          width: 36px;
          height: 36px;
          background: #41422f;
          color: #e5b984;
          font-weight: 800;
          font-size: 14px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
        }
        .pag-t {
          font-size: 11px;
          font-weight: 700;
          color: #212121;
          margin-bottom: 6px;
        }
        .pag-d {
          font-size: 9.5px;
          line-height: 1.35;
          color: #666;
        }

        /* CONTATO & AGRADECIMENTO */
        .split-contato-layout,
        .split-agradece-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          height: 100%;
        }
        .contato-photo-side img,
        .agradece-photo-side img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .contato-info-side,
        .agradece-info-side {
          padding: 44px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .manifesto-box p {
          font-size: 14px;
          line-height: 1.6;
          color: #41422f;
          font-style: italic;
          margin-bottom: 30px;
        }
        .contato-details h3 {
          font-size: 16px;
          font-weight: 800;
          color: #41422f;
          margin-bottom: 8px;
        }
        .contato-details p {
          font-size: 12px;
          color: #555;
          line-height: 1.5;
        }
        .contato-phone {
          font-weight: 700;
          color: #6b8e5e !important;
          margin-top: 8px;
        }
        .agradece-title {
          font-size: 32px;
          font-weight: 800;
          letter-spacing: 0.1em;
          color: #ffffff;
          margin-bottom: 16px;
        }
        .agradece-text {
          font-size: 13px;
          line-height: 1.6;
          color: rgba(235, 230, 221, 0.9);
          margin-bottom: 14px;
        }
        .agradece-sub {
          font-size: 12px;
          line-height: 1.5;
          color: rgba(235, 230, 221, 0.7);
          margin-bottom: 28px;
        }
        .agradece-signature strong {
          display: block;
          font-size: 12px;
          letter-spacing: 0.1em;
          color: #e5b984;
          margin-bottom: 4px;
        }
        .agradece-signature span {
          font-size: 10px;
          letter-spacing: 0.08em;
          color: rgba(235, 230, 221, 0.6);
        }

        /* SLIDE EM BRANCO */
        .blank-body {
          padding: 40px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .blank-title-input {
          font-size: 22px;
          font-weight: 800;
          color: #41422f;
          background: transparent;
          border: none;
          border-bottom: 2px solid #9f7a55;
          padding: 6px 0;
          outline: none;
        }
        .blank-text-area {
          flex: 1;
          font-size: 14px;
          line-height: 1.6;
          color: #333;
          background: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(0, 0, 0, 0.1);
          border-radius: 6px;
          padding: 16px;
          resize: none;
          outline: none;
        }

        /* ESTILOS DE IMPRESSÃO / EXPORTAÇÃO PDF */
        @media print {
          .no-print {
            display: none !important;
          }
          body,
          .apresentacao-root {
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .apresentacao-container {
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            gap: 0 !important;
          }
          .slide-wrapper {
            page-break-after: always !important;
            break-after: page !important;
            width: 100vw !important;
            height: 100vh !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .slide-box {
            width: 100vw !important;
            height: 100vh !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }
        }
        @page {
          size: 1440px 810px landscape;
          margin: 0;
        }
      `}</style>
    </div>
  );
}
