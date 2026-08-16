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
  type: "cover" | "sumario" | "quemsomos" | "ambientes_lista" | "descricao" | "etapas" | "env" | "extra" | "blank" | "investimento" | "premium" | "master" | "pagamento" | "contato" | "agradecimento";
  ambientIndex?: number;
  ambientName: string;
  images: SlideImage[];
  coverBg?: string;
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

function buildInitialSlides(ambientes: Ambiente[], clienteNome: string): SlideData[] {
  const slides: SlideData[] = [];

  // 1. Capa
  slides.push({
    id: "slide-capa",
    type: "cover",
    ambientName: clienteNome || "Cliente",
    images: [],
    coverBg: "/imagens-ambientes/pdf-capa-generica.jpg",
  });

  // 2. Sumário
  slides.push({
    id: "slide-sumario",
    type: "sumario",
    ambientName: "Sumário",
    images: [],
  });

  // 3. Quem Somos & Diferenciais
  slides.push({
    id: "slide-quemsomos",
    type: "quemsomos",
    ambientName: "Quem Somos",
    images: [],
  });

  // 4. Ambientes Contemplados & Escopo
  slides.push({
    id: "slide-ambientes-lista",
    type: "ambientes_lista",
    ambientName: "Ambientes Contemplados",
    images: [],
  });

  // 5. Descrição do Projeto
  slides.push({
    id: "slide-descricao",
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
  });

  // 6. Etapas de Execução
  slides.push({
    id: "slide-etapas",
    type: "etapas",
    ambientName: "Etapas de Execução",
    images: [],
  });

  // 7+. Renders e Fotos dos Ambientes
  ambientes.forEach((amb, idx) => {
    const fotoSrc = fotoApresentacaoParaAmbiente(amb.nome);
    slides.push({
      id: `slide-amb-${amb.id}`,
      type: "env",
      ambientIndex: idx,
      ambientName: amb.nome || `Ambiente ${idx + 1}`,
      images: [
        { src: fotoSrc, x: 0, y: 0, w: 1120, h: 520 },
      ],
    });
  });

  // Se não houver ambientes cadastrados, adiciona pelo menos um ambiente demo
  if (ambientes.length === 0) {
    slides.push({
      id: "slide-amb-demo",
      type: "env",
      ambientIndex: 0,
      ambientName: "Sala de Estar + Hall",
      images: [
        { src: "/imagens-apresenta/pdf-sala-estar.png", x: 0, y: 0, w: 1120, h: 520 },
      ],
    });
  }

  // Investimento
  slides.push({
    id: "slide-investimento",
    type: "investimento",
    ambientName: "Investimento",
    images: [],
  });

  // Linha Premium
  slides.push({
    id: "slide-premium",
    type: "premium",
    ambientName: "Linha Premium",
    images: [],
  });

  // Linha Master
  slides.push({
    id: "slide-master",
    type: "master",
    ambientName: "Linha Master",
    images: [],
  });

  // Forma de Pagamento
  slides.push({
    id: "slide-pagamento",
    type: "pagamento",
    ambientName: "Forma de Pagamento",
    images: [],
  });

  // Contato
  slides.push({
    id: "slide-contato",
    type: "contato",
    ambientName: "Contato",
    images: [
      {
        src: "/imagens-ambientes/pdf-dormitorio-master.jpg",
        x: 0,
        y: 0,
        w: 500,
        h: 400,
      },
    ],
  });

  // Agradecimento Final
  slides.push({
    id: "slide-agradecimento",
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
  });

  return slides;
}

// ── COMPONENTE PRINCIPAL ──

export default function ApresentacaoContent() {
  const { cliente, ambientes } = useOrcamento();
  const dataOrcamento = new Date().toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  }).toUpperCase();

  const [slides, setSlides] = useState<SlideData[]>(() =>
    buildInitialSlides(ambientes, cliente?.nome || "")
  );

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Sincronizar ambientes dinamicamente mantendo customizações
  const prevAmbientesLen = useRef(ambientes.length);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (ambientes.length !== prevAmbientesLen.current) {
      prevAmbientesLen.current = ambientes.length;
      setSlides((prev) => {
        const cover = prev.find((s) => s.type === "cover");
        const sumario = prev.find((s) => s.type === "sumario");
        const quemsomos = prev.find((s) => s.type === "quemsomos");
        const ambientesLista = prev.find((s) => s.type === "ambientes_lista");
        const descricao = prev.find((s) => s.type === "descricao");
        const etapas = prev.find((s) => s.type === "etapas");
        const extras = prev.filter((s) => s.type === "extra" || s.type === "blank");
        const investimento = prev.find((s) => s.type === "investimento");
        const premium = prev.find((s) => s.type === "premium");
        const master = prev.find((s) => s.type === "master");
        const pagamento = prev.find((s) => s.type === "pagamento");
        const contato = prev.find((s) => s.type === "contato");
        const agradecimento = prev.find((s) => s.type === "agradecimento");

        const envs: SlideData[] = ambientes.map((amb, idx) => {
          const fotoSrc = fotoApresentacaoParaAmbiente(amb.nome);
          return {
            id: `slide-amb-${amb.id}`,
            type: "env" as const,
            ambientIndex: idx,
            ambientName: amb.nome || `Ambiente ${idx + 1}`,
            images: [
              { src: fotoSrc, x: 0, y: 0, w: 1120, h: 520 },
            ],
          };
        });

        const result: SlideData[] = [];
        if (cover) result.push(cover);
        if (sumario) result.push(sumario);
        if (quemsomos) result.push(quemsomos);
        if (ambientesLista) result.push(ambientesLista);
        if (descricao) result.push(descricao);
        if (etapas) result.push(etapas);
        result.push(...envs, ...extras);
        if (investimento) result.push(investimento);
        if (premium) result.push(premium);
        if (master) result.push(master);
        if (pagamento) result.push(pagamento);
        if (contato) result.push(contato);
        if (agradecimento) result.push(agradecimento);

        return result;
      });
    }
  }, [ambientes]);

  // ── DRAG / RESIZE INTERATIVIDADE ──
  const dragRef = useRef<DragState | null>(null);
  const resizeRef = useRef<ResizeState | null>(null);

  const positionHandle = useCallback(
    (h: HTMLDivElement, img: HTMLImageElement) => {
      const dir = h.dataset.dir!;
      const l = img.offsetLeft,
        t = img.offsetTop,
        w = img.offsetWidth,
        hh = img.offsetHeight;
      if (dir === "nw") { h.style.left = l - 7 + "px"; h.style.top = t - 7 + "px"; }
      if (dir === "ne") { h.style.left = l + w - 7 + "px"; h.style.top = t - 7 + "px"; }
      if (dir === "sw") { h.style.left = l - 7 + "px"; h.style.top = t + hh - 7 + "px"; }
      if (dir === "se") { h.style.left = l + w - 7 + "px"; h.style.top = t + hh - 7 + "px"; }
    },
    []
  );

  const positionAllHandles = useCallback(
    (zone: HTMLElement, img: HTMLImageElement) => {
      zone.querySelectorAll<HTMLDivElement>(".resize-handle").forEach((h) =>
        positionHandle(h, img)
      );
    },
    [positionHandle]
  );

  const moveDrag = useCallback(
    (cx: number, cy: number) => {
      const d = dragRef.current;
      if (!d) return;
      const { img, zone, ox, oy } = d;
      const zw = zone.offsetWidth,
        zh = zone.offsetHeight;
      let nl = cx - ox,
        nt = cy - oy;
      nl = Math.max(-img.offsetWidth * 0.7, Math.min(nl, zw - img.offsetWidth * 0.3));
      nt = Math.max(-img.offsetHeight * 0.7, Math.min(nt, zh - img.offsetHeight * 0.3));
      img.style.left = nl + "px";
      img.style.top = nt + "px";
      positionAllHandles(zone, img);
    },
    [positionAllHandles]
  );

  const doResize = useCallback(
    (cx: number, cy: number) => {
      const r = resizeRef.current;
      if (!r) return;
      const { img, zone, dir, startX, startY, startL, startT, startW, startH } = r;
      const dx = cx - startX,
        dy = cy - startY;
      let nl = startL,
        nt = startT,
        nw = startW,
        nh = startH;

      if (dir === "se") { nw = Math.max(IMG_MIN, startW + dx); nh = Math.max(IMG_MIN, startH + dy); }
      if (dir === "sw") { nw = Math.max(IMG_MIN, startW - dx); nl = startL + startW - nw; nh = Math.max(IMG_MIN, startH + dy); }
      if (dir === "ne") { nw = Math.max(IMG_MIN, startW + dx); nt = startT + startH - Math.max(IMG_MIN, startH - dy); nh = Math.max(IMG_MIN, startH - dy); }
      if (dir === "nw") { nw = Math.max(IMG_MIN, startW - dx); nl = startL + startW - nw; nt = startT + startH - Math.max(IMG_MIN, startH - dy); nh = Math.max(IMG_MIN, startH - dy); }

      img.style.left = nl + "px";
      img.style.top = nt + "px";
      img.style.width = nw + "px";
      img.style.height = nh + "px";
      positionAllHandles(zone, img);
    },
    [positionAllHandles]
  );

  // Global mouse/touch listeners
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (dragRef.current) moveDrag(e.clientX, e.clientY);
      if (resizeRef.current) doResize(e.clientX, e.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (dragRef.current) moveDrag(t.clientX, t.clientY);
      if (resizeRef.current) doResize(t.clientX, t.clientY);
    };
    const onUp = () => {
      dragRef.current = null;
      resizeRef.current = null;
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("mouseup", onUp);
    document.addEventListener("touchend", onUp);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("touchend", onUp);
    };
  }, [moveDrag, doResize]);

  // ── HELPERS DE IMAGEM ──
  const defaultImagePosition = useCallback(
    (
      zone: HTMLElement,
      naturalW: number,
      naturalH: number
    ): { x: number; y: number; w: number; h: number } => {
      const zw = zone.offsetWidth || 1080;
      const zh = zone.offsetHeight || 500;
      const zoneAspect = zw / zh;
      const imgAspect = naturalW / naturalH;

      let w = zw;
      let h = zh;
      if (imgAspect > zoneAspect) {
        h = zh;
        w = zh * imgAspect;
      } else {
        w = zw;
        h = zw / imgAspect;
      }

      return {
        x: (zw - w) / 2,
        y: (zh - h) / 2,
        w: w,
        h: h,
      };
    },
    []
  );

  const applyImageToZone = useCallback(
    (
      zone: HTMLElement,
      src: string,
      naturalW?: number,
      naturalH?: number,
      existingImg?: HTMLImageElement | null
    ) => {
      const img = existingImg || zone.querySelector<HTMLImageElement>("img.slide-photo");
      if (img) {
        img.src = src;
        if (naturalW && naturalH) {
          img.onload = () => {
            const pos = defaultImagePosition(zone, naturalW, naturalH);
            img.style.left = pos.x + "px";
            img.style.top = pos.y + "px";
            img.style.width = pos.w + "px";
            img.style.height = pos.h + "px";
            positionAllHandles(zone, img);
          };
        } else {
          positionAllHandles(zone, img);
        }
        return;
      }

      const newImg = document.createElement("img");
      newImg.className = "slide-photo";
      newImg.src = src;
      newImg.alt = "Render do Ambiente";
      newImg.onload = () => {
        const nw = naturalW || newImg.naturalWidth;
        const nh = naturalH || newImg.naturalHeight;
        const pos = defaultImagePosition(zone, nw, nh);
        newImg.style.left = pos.x + "px";
        newImg.style.top = pos.y + "px";
        newImg.style.width = pos.w + "px";
        newImg.style.height = pos.h + "px";
        positionAllHandles(zone, newImg);
      };
      newImg.style.cssText = `position:absolute;cursor:move;user-select:none;touch-action:none;object-fit:cover;`;

      zone.appendChild(newImg);

      // Alças de redimensionamento
      const corners = ["nw", "ne", "sw", "se"];
      corners.forEach((dir) => {
        const h = document.createElement("div");
        h.className = "resize-handle " + dir;
        h.dataset.dir = dir;
        zone.appendChild(h);
        positionHandle(h, newImg);

        h.addEventListener("mousedown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          resizeRef.current = {
            img: newImg, zone, dir,
            startX: e.clientX, startY: e.clientY,
            startL: newImg.offsetLeft, startT: newImg.offsetTop,
            startW: newImg.offsetWidth, startH: newImg.offsetHeight,
          };
        });
        h.addEventListener("touchstart", (e) => {
          e.stopPropagation();
          const t = e.touches[0];
          resizeRef.current = {
            img: newImg, zone, dir,
            startX: t.clientX, startY: t.clientY,
            startL: newImg.offsetLeft, startT: newImg.offsetTop,
            startW: newImg.offsetWidth, startH: newImg.offsetHeight,
          };
        }, { passive: true });
      });

      // Ouvintes de arraste na imagem
      newImg.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        dragRef.current = {
          img: newImg, zone,
          ox: e.clientX - newImg.offsetLeft,
          oy: e.clientY - newImg.offsetTop,
        };
      });
      newImg.addEventListener("touchstart", (e) => {
        const t = e.touches[0];
        dragRef.current = {
          img: newImg, zone,
          ox: t.clientX - newImg.offsetLeft,
          oy: t.clientY - newImg.offsetTop,
        };
      }, { passive: true });
    },
    [defaultImagePosition, positionHandle, positionAllHandles]
  );

  // ── UPLOAD DE FUNDO DA CAPA ──
  const handleCoverBg = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const src = ev.target?.result as string;
        setSlides((prev) =>
          prev.map((s) => (s.id === "slide-capa" ? { ...s, coverBg: src } : s))
        );
      };
      reader.readAsDataURL(file);
    },
    []
  );

  // ── ADICIONAR SLIDE EXTRA / VAZIO ──
  const addExtraSlide = useCallback((ambIdx: number) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      const nomeAmb = ambientes[ambIdx]?.nome || `Ambiente ${ambIdx + 1}`;
      reader.onload = (ev) => {
        const src = ev.target?.result as string;
        const slideId = generateId();
        setSlides((prev) => {
          const envSlideId = `slide-amb-${ambientes[ambIdx]?.id}`;
          const idx = prev.findIndex((s) => s.id === envSlideId);
          const newSlide: SlideData = {
            id: slideId,
            type: "extra",
            ambientName: nomeAmb,
            images: [],
          };
          const copy = [...prev];
          copy.splice(idx + 1, 0, newSlide);
          return copy;
        });
        setTimeout(() => {
          const zone = document.getElementById(`zone-${slideId}`);
          if (zone) {
            applyImageToZone(zone, src);
          }
        }, 80);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }, [ambientes, applyImageToZone]);

  const addBlankSlide = useCallback(() => {
    const id = generateId();
    setSlides((prev) => [
      ...prev,
      { id, type: "blank", ambientName: "Slide em Branco", images: [] },
    ]);
  }, []);

  const removeSlide = useCallback((slideId: string) => {
    setSlides((prev) => prev.filter((s) => s.id !== slideId));
  }, []);

  // ── UPLOAD DE IMAGEM EM SLIDE DE AMBIENTE ──
  const handleEnvFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, slide: SlideData) => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      files.forEach((file, fi) => {
        const reader = new FileReader();
        const zoneId =
          slide.type === "env"
            ? `zone-amb-${slide.ambientIndex}`
            : `zone-${slide.id}`;
        const nomeAmb = slide.ambientName;

        reader.onload = (ev) => {
          const src = ev.target?.result as string;
          if (fi === 0) {
            const zone = document.getElementById(zoneId);
            if (zone) {
              applyImageToZone(zone, src);
            }
          } else {
            const newId = generateId();
            setSlides((prev) => {
              const idx = prev.findIndex((s) => s.id === slide.id);
              const newSlide: SlideData = {
                id: newId,
                type: "extra",
                ambientName: nomeAmb,
                images: [],
              };
              const copy = [...prev];
              copy.splice(idx + 1, 0, newSlide);
              return copy;
            });
            setTimeout(() => {
              const zone = document.getElementById(`zone-${newId}`);
              if (zone) {
                applyImageToZone(zone, src);
              }
            }, 80);
          }
        };
        reader.readAsDataURL(file);
      });
      e.target.value = "";
    },
    [applyImageToZone]
  );

  // Auto-load padrão de imagens nas zonas
  useEffect(() => {
    slides.forEach((slide) => {
      if (slide.images.length > 0) {
        const zoneId = slide.type === "env"
          ? `zone-amb-${slide.ambientIndex}`
          : `zone-${slide.id}`;
        const timer = setTimeout(() => {
          const zone = document.getElementById(zoneId);
          if (zone && !zone.querySelector("img.slide-photo")) {
            applyImageToZone(zone, slide.images[0].src, slide.images[0].naturalW, slide.images[0].naturalH);
          }
        }, 120);
        timersRef.current.push(timer);
      }
    });
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [slides, applyImageToZone]);

  const totalCalculado = calcularTotal(ambientes);

  return (
    <div className="apresentacao-root">
      {/* ── TOOLBAR SUPERIOR ── */}
      <header className="top-toolbar">
        <div className="toolbar-container">
          <div className="brand-group">
            <img
              src="/imagens-explan/Group.png"
              alt="Explan"
              className="brand-logo"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/imagens-explan/Explan.png";
              }}
            />
            <div className="brand-divider" />
            <div className="brand-titles">
              <span className="brand-name">EXPLAN</span>
              <span className="page-subtitle">Apresentação Comercial</span>
            </div>
          </div>

          {/* Quick jump to slides */}
          <div className="slide-selector">
            <span className="selector-label">Ir para slide:</span>
            <select
              value={activeSlideIndex}
              onChange={(e) => {
                const idx = parseInt(e.target.value);
                setActiveSlideIndex(idx);
                const el = document.getElementById(slides[idx]?.id);
                el?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
              className="select-slide-dropdown"
            >
              {slides.map((s, i) => (
                <option key={s.id} value={i}>
                  {String(i + 1).padStart(2, "0")} - {s.ambientName}
                </option>
              ))}
            </select>
          </div>

          <div className="toolbar-actions">
            <button className="btn-tool btn-outline" onClick={addBlankSlide}>
              + Slide Vazio
            </button>
            <button className="btn-tool btn-primary" onClick={() => window.print()}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              Exportar PDF / Imprimir
            </button>
            <a href="/painel" className="btn-tool btn-secondary">
              ← Painel
            </a>
          </div>
        </div>
      </header>

      {/* ── ÁREA DO APRESENTADOR / SLIDES ── */}
      <main className="deck-container">
        {slides.map((slide, slideIdx) => {
          // ── SLIDE 1: CAPA ──
          if (slide.type === "cover") {
            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">01</span>
                  <span className="slide-title-label">Capa Principal</span>
                  <div className="slide-controls">
                    <button
                      className="btn-slide-action"
                      onClick={() => document.getElementById("capa-file-input")?.click()}
                    >
                      Trocar foto de fundo
                    </button>
                    <input
                      type="file"
                      id="capa-file-input"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleCoverBg}
                    />
                  </div>
                </div>

                <div className="slide-canvas slide-cover-style">
                  {slide.coverBg && (
                    <img src={slide.coverBg} alt="Capa" className="cover-bg-image" />
                  )}
                  <div className="cover-dark-gradient" />

                  <div className="cover-inner-content">
                    <div className="mobile-rotate-pill">
                      <span>GIRE O CELULAR PARA UMA MELHOR EXPERIÊNCIA!</span>
                    </div>

                    <div className="cover-logo-wrapper">
                      <img
                        src="/imagens-explan/Explan.png"
                        alt="Explan Móveis Planejados"
                        className="cover-logo-img"
                      />
                    </div>

                    <div className="cover-welcome-track">
                      <span className="line-accent" />
                      <span className="welcome-text">BEM - VINDO</span>
                      <span className="line-accent" />
                    </div>

                    <h1 className="cover-main-title">
                      PROPOSTA DE MÓVEIS PLANEJADOS
                    </h1>

                    <div className="cover-client-box">
                      <span
                        className="client-name-editable"
                        contentEditable
                        suppressContentEditableWarning
                      >
                        {cliente?.nome || "CLIENTE EXCLUSIVO"}
                      </span>
                    </div>

                    <div className="cover-footer-date">
                      <span>{dataOrcamento}</span>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 2: SUMÁRIO ──
          if (slide.type === "sumario") {
            const itemsSumario = [
              { num: "03", title: "QUEM SOMOS" },
              { num: "04", title: "AMBIENTES CONTEMPLADOS" },
              { num: "05", title: "DESCRIÇÃO DO PROJETO" },
              { num: "06", title: "ETAPAS DE EXECUÇÃO" },
              { num: "07", title: "NOSSA QUALIDADE" },
              { num: "08", title: "OPCIONAIS ESSENCIAIS" },
              { num: "09", title: "CRONOGRAMA DAS ETAPAS" },
              { num: "10", title: "ACOMPANHAMENTO DA EXECUÇÃO" },
              { num: "11", title: "INVESTIMENTO" },
              { num: "12", title: "PROJETOS 3D & RENDERS" },
              { num: "13", title: "LINHA PREMIUM" },
              { num: "14", title: "LINHA MASTER" },
              { num: "15", title: "FORMA DE PAGAMENTO" },
              { num: "16", title: "CONTATO" },
              { num: "17", title: "AGRADECIMENTO FINAL" },
            ];

            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">02</span>
                  <span className="slide-title-label">Sumário Executivo</span>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="slide-top-bar">
                    <span className="top-bar-category">PROPOSTA DE MÓVEIS PLANEJADOS</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  <div className="sumario-content-wrap">
                    <h2 className="editorial-main-title">SUMÁRIO</h2>

                    <div className="sumario-grid">
                      <div className="sumario-col">
                        {itemsSumario.slice(0, 8).map((item) => (
                          <div key={item.num} className="sumario-line">
                            <span className="sumario-text">{item.title}</span>
                            <span className="sumario-dots" />
                            <span className="sumario-num">{item.num}</span>
                          </div>
                        ))}
                      </div>

                      <div className="sumario-col">
                        {itemsSumario.slice(8).map((item) => (
                          <div key={item.num} className="sumario-line">
                            <span className="sumario-text">{item.title}</span>
                            <span className="sumario-dots" />
                            <span className="sumario-num">{item.num}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">EXPLAN MÓVEIS PLANEJADOS — GOIÂNIA / GO</span>
                    <span className="footer-page-indicator">02</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 3: QUEM SOMOS ──
          if (slide.type === "quemsomos") {
            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">03</span>
                  <span className="slide-title-label">Quem Somos & Diferenciais</span>
                </div>

                <div className="slide-canvas slide-dark-luxury">
                  <div className="slide-top-bar dark-mode">
                    <span className="top-bar-category">NOSSA HISTÓRIA E COMPROMISSO</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo invert" />
                  </div>

                  <div className="quemsomos-container">
                    <div className="quemsomos-quote-banner">
                      <h2 className="quote-text">
                        ESCUTA CUIDADOSA E SOLUÇÕES PENSADAS PARA CADA ROTINA.
                      </h2>
                    </div>

                    <div className="pillars-grid">
                      <div className="pillar-card">
                        <span className="pillar-tag">NOSSA HISTÓRIA</span>
                        <p className="pillar-desc">
                          Em Goiânia, transformamos escolhas complexas em projetos claros, inteligentes e bem conduzidos.
                        </p>
                      </div>

                      <div className="pillar-card">
                        <span className="pillar-tag">NOSSOS DIFERENCIAIS</span>
                        <p className="pillar-desc">
                          Arquitetos, engenheiros e designers acompanhando de perto cada etapa da criação à instalação.
                        </p>
                      </div>

                      <div className="pillar-card">
                        <span className="pillar-tag">QUALIDADE</span>
                        <p className="pillar-desc">
                          Escritório, showroom e fábrica própria de ponta para maior controle, precisão e acabamento impecável.
                        </p>
                      </div>

                      <div className="pillar-card">
                        <span className="pillar-tag">ATENDIMENTO & PÓS-VENDA</span>
                        <p className="pillar-desc">
                          Garantia de 5 anos com suporte contínuo, transparência e segurança jurídica em todo o contrato.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="slide-bottom-bar dark-mode">
                    <span className="footer-brand-text">EXPLAN — EXCELÊNCIA EM MARCENARIA SOB MEDIDA</span>
                    <span className="footer-page-indicator">03</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 4: AMBIENTES CONTEMPLADOS & ESCOPO ──
          if (slide.type === "ambientes_lista") {
            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">04</span>
                  <span className="slide-title-label">Ambientes & Escopo Incluso</span>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="slide-top-bar">
                    <span className="top-bar-category">ESCOPO DO PROJETO</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  <div className="escopo-grid-layout">
                    <div className="escopo-column">
                      <div className="escopo-header-box">
                        <div className="escopo-icon-circle">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                            <polyline points="9 22 9 12 15 12 15 22" />
                          </svg>
                        </div>
                        <h3 className="escopo-col-title">Ambientes contemplados:</h3>
                      </div>

                      <ul className="escopo-items-list">
                        {ambientes.length > 0 ? (
                          ambientes.map((amb, i) => (
                            <li key={amb.id || i} className="escopo-item">
                              <span className="bullet-dash">—</span>
                              <span className="item-text-main">{amb.nome}</span>
                            </li>
                          ))
                        ) : (
                          <>
                            <li className="escopo-item"><span className="bullet-dash">—</span> 02 Quartos</li>
                            <li className="escopo-item"><span className="bullet-dash">—</span> 01 Suíte Master</li>
                            <li className="escopo-item"><span className="bullet-dash">—</span> Hall + Sala de Estar</li>
                            <li className="escopo-item"><span className="bullet-dash">—</span> Sala de Jantar integrada a Cozinha</li>
                            <li className="escopo-item"><span className="bullet-dash">—</span> 01 Banheiro Social</li>
                            <li className="escopo-item"><span className="bullet-dash">—</span> 01 Área de Serviço</li>
                            <li className="escopo-item"><span className="bullet-dash">—</span> Varanda Gourmet</li>
                          </>
                        )}
                      </ul>
                    </div>

                    <div className="escopo-column highlight-col">
                      <div className="escopo-header-box">
                        <div className="escopo-icon-circle green">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                        <h3 className="escopo-col-title">O que está incluído:</h3>
                      </div>

                      <ul className="escopo-items-list">
                        <li className="escopo-item check-item">
                          <span className="check-mark">✓</span>
                          <span>Caderno Técnico completo e detalhado;</span>
                        </li>
                        <li className="escopo-item check-item">
                          <span className="check-mark">✓</span>
                          <span>Projeto executivo para fabricação milimétrica;</span>
                        </li>
                        <li className="escopo-item check-item">
                          <span className="check-mark">✓</span>
                          <span>Preparação e proteção completa com salva-piso;</span>
                        </li>
                        <li className="escopo-item check-item">
                          <span className="check-mark">✓</span>
                          <span>Execução de todos os móveis planejados contratados;</span>
                        </li>
                        <li className="escopo-item check-item">
                          <span className="check-mark">✓</span>
                          <span>Instalação completa da iluminação dos móveis (LED);</span>
                        </li>
                        <li className="escopo-item check-item">
                          <span className="check-mark">✓</span>
                          <span>Limpeza técnica e organização após montagem;</span>
                        </li>
                        <li className="escopo-item check-item">
                          <span className="check-mark">✓</span>
                          <span>Garantia oficial de 5 anos com certificado.</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">EXPLAN MÓVEIS PLANEJADOS</span>
                    <span className="footer-page-indicator">04</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 5: DESCRIÇÃO DO PROJETO ──
          if (slide.type === "descricao") {
            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">05</span>
                  <span className="slide-title-label">Descrição do Projeto</span>
                  <div className="slide-controls">
                    <button
                      className="btn-slide-action"
                      onClick={() => document.getElementById("file-descricao-img")?.click()}
                    >
                      Trocar foto do projeto
                    </button>
                    <input
                      type="file"
                      id="file-descricao-img"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => handleEnvFile(e, slide)}
                    />
                  </div>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="slide-top-bar">
                    <span className="top-bar-category">CONCEITO ARQUITETÔNICO</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  <div className="descricao-split-layout">
                    <div className="descricao-text-side">
                      <span className="section-mini-tag">SOBRE O PROJETO</span>
                      <h2 className="descricao-headline">Equilíbrio, Estética e Máximo Aproveitamento</h2>

                      <div
                        className="descricao-body-editable"
                        contentEditable
                        suppressContentEditableWarning
                      >
                        <p>
                          Trata-se de um projeto residencial exclusivo de móveis planejados, contemplando todos os ambientes integrados com harmonia e sofisticação.
                        </p>
                        <p>
                          O projeto de marcenaria contempla o desenvolvimento milimétrico dos móveis de cada espaço, considerando o fluxo interno, a rotina dos moradores e a perfeita sinergia entre design moderno, durabilidade e ergonomia.
                        </p>
                        <p>
                          Utilizamos materiais de alto padrão, painéis com acabamentos resistentes e sistemas de amortecimento de última geração para proporcionar conforto em cada detalhe.
                        </p>
                      </div>
                    </div>

                    <div className="descricao-visual-side">
                      <div className="render-viewport" id={`zone-${slide.id}`}>
                        <div className="drag-helper-badge">Arraste para ajustar enquadramento</div>
                      </div>
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">EXPLAN MÓVEIS PLANEJADOS</span>
                    <span className="footer-page-indicator">05</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 6: ETAPAS DE EXECUÇÃO ──
          if (slide.type === "etapas") {
            const etapas = [
              {
                num: "01",
                title: "Briefing",
                desc: "Primeira reunião destinada ao entendimento das necessidades do cliente. Definição de estilo, funcionalidade, acabamentos e orçamento.",
              },
              {
                num: "02",
                title: "Caderno Técnico",
                desc: "Elaboração completa do projeto executivo com medidas finais, paginação, detalhamento construtivo, ferragens e iluminação.",
              },
              {
                num: "03",
                title: "Aprovação",
                desc: "Apresentação detalhada ao cliente para conferência e validação. A produção só inicia após aprovação total.",
              },
              {
                num: "04",
                title: "Checklist do Local",
                desc: "Vistoria técnica para conferir medidas finais, pontos elétricos, hidráulicos, prumos e nivelamentos antes da montagem.",
              },
              {
                num: "05",
                title: "Preparação do Ambiente",
                desc: "Proteção completa de pisos e superfícies com salva-piso e materiais antichoque, garantindo limpeza e integridade.",
              },
              {
                num: "06",
                title: "Execução & Montagem",
                desc: "Fabricação em maquinário computadorizado de alta precisão, pré-montagem em fábrica e instalação por equipe especializada.",
              },
              {
                num: "07",
                title: "Certificado de Entrega",
                desc: "Vistoria final com o cliente, entrega do certificado de conclusão, manual de cuidados e início da garantia de 5 anos.",
              },
            ];

            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">06</span>
                  <span className="slide-title-label">Etapas de Execução</span>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="slide-top-bar">
                    <span className="top-bar-category">METODOLOGIA EXPLAN</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  <div className="etapas-main-wrap">
                    <div className="etapas-header-box">
                      <h2 className="etapas-title">ETAPAS DA EXECUÇÃO</h2>
                      <div className="etapas-pills-flow">
                        {etapas.map((et) => (
                          <div key={et.num} className="etapa-flow-step">
                            <span className="step-badge">{et.num}</span>
                            <span className="step-name">{et.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="etapas-cards-list">
                      {etapas.map((et) => (
                        <div key={et.num} className="etapa-detail-row">
                          <div className="etapa-num-circle">{et.num}</div>
                          <div className="etapa-text-block">
                            <strong className="etapa-block-title">{et.title}</strong> —{" "}
                            <span className="etapa-block-desc">{et.desc}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">EXPLAN MÓVEIS PLANEJADOS</span>
                    <span className="footer-page-indicator">06</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDES DE AMBIENTES (RENDERS & FOTOS) ──
          if (slide.type === "env" || slide.type === "extra" || slide.type === "blank") {
            const isExtra = slide.type === "extra" || slide.type === "blank";
            const zoneId =
              slide.type === "env"
                ? `zone-amb-${slide.ambientIndex}`
                : `zone-${slide.id}`;
            const fileId =
              slide.type === "env"
                ? `file-amb-${ambientes[slide.ambientIndex!]?.id || slideIdx}`
                : `file-${slide.id}`;

            const pageNum = String(slideIdx + 1).padStart(2, "0");

            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">{pageNum}</span>
                  <span className="slide-title-label">{slide.ambientName}</span>

                  <div className="slide-controls">
                    {slide.type === "env" && (
                      <button
                        className="btn-slide-action btn-add-extra"
                        onClick={() => addExtraSlide(slide.ambientIndex!)}
                      >
                        + Slide extra deste ambiente
                      </button>
                    )}
                    <button
                      className="btn-slide-action"
                      onClick={() => document.getElementById(fileId)?.click()}
                    >
                      Trocar foto / render
                    </button>
                    <input
                      type="file"
                      id={fileId}
                      accept="image/*"
                      multiple
                      style={{ display: "none" }}
                      onChange={(e) => handleEnvFile(e, slide)}
                    />
                    {isExtra && (
                      <button
                        className="btn-slide-action btn-danger"
                        onClick={() => removeSlide(slide.id)}
                      >
                        Remover slide
                      </button>
                    )}
                  </div>
                </div>

                <div className="slide-canvas slide-render-card">
                  {/* Top Bar */}
                  <div className="slide-top-bar">
                    <span className="top-bar-category">PROPOSTA DE MÓVEIS PLANEJADOS</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  {/* Main Render Area with Zoom & Drag */}
                  <div className="render-main-zone" id={zoneId}>
                    <div className="drag-helper-badge">Arraste para enquadrar | Puxe as alças para dimensionar</div>
                  </div>

                  {/* Bottom Room Banner */}
                  <div className="slide-room-banner">
                    <div className="banner-left">
                      <span className="banner-room-title">
                        {slide.type === "blank" ? (
                          <span contentEditable suppressContentEditableWarning>
                            Título do Ambiente (clique para editar)
                          </span>
                        ) : (
                          slide.ambientName
                        )}
                      </span>
                      <span className="banner-room-sub">PROJETO SOB MEDIDA COM ACABAMENTOS PREMIUM</span>
                    </div>

                    <div className="banner-right">
                      <span className="banner-brand">EXPLAN MÓVEIS PLANEJADOS</span>
                      <span className="banner-page-num">{pageNum}</span>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 11: INVESTIMENTO ──
          if (slide.type === "investimento") {
            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">11</span>
                  <span className="slide-title-label">Tabela de Investimento</span>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="slide-top-bar">
                    <span className="top-bar-category">PROPOSTA COMERCIAL</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  <div className="investimento-layout">
                    <div className="investimento-header">
                      <h2 className="investimento-main-title">Investimento</h2>
                      <span className="investimento-sub-title">Ambientes contemplados no projeto</span>
                    </div>

                    <div className="investimento-split">
                      <div className="investimento-list-side">
                        {ambientes.length > 0 ? (
                          ambientes.map((amb, idx) => (
                            <div key={amb.id || idx} className="investimento-row">
                              <div className="inv-row-info">
                                <span className="inv-room-name">{amb.nome}</span>
                                <span className="inv-room-desc">
                                  Soluções planejadas que integram conforto, funcionalidade e estética sob medida.
                                </span>
                              </div>
                              <div className="inv-row-price">
                                {amb.total ? formatarMoeda(amb.total) : "R$ XX.XXX"}
                              </div>
                            </div>
                          ))
                        ) : (
                          <>
                            <div className="investimento-row">
                              <div className="inv-row-info">
                                <span className="inv-room-name">Sala de Estar + Hall</span>
                                <span className="inv-room-desc">Soluções planejadas que integram conforto, funcionalidade e estética.</span>
                              </div>
                              <div className="inv-row-price">R$ XX.XXX</div>
                            </div>
                            <div className="investimento-row">
                              <div className="inv-row-info">
                                <span className="inv-room-name">Sala de Jantar integrada à Cozinha</span>
                                <span className="inv-room-desc">Integração inteligente dos ambientes com design e praticidade.</span>
                              </div>
                              <div className="inv-row-price">R$ XX.XXX</div>
                            </div>
                            <div className="investimento-row">
                              <div className="inv-row-info">
                                <span className="inv-room-name">Suíte Master</span>
                                <span className="inv-room-desc">Ambiente acolhedor com marcenaria sob medida para seu descanso.</span>
                              </div>
                              <div className="inv-row-price">R$ XX.XXX</div>
                            </div>
                            <div className="investimento-row">
                              <div className="inv-row-info">
                                <span className="inv-room-name">Quarto 01 e Quarto 02</span>
                                <span className="inv-room-desc">Funcionalidade e personalidade para cada detalhe.</span>
                              </div>
                              <div className="inv-row-price">R$ XX.XXX</div>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="investimento-card-side">
                        <div className="total-box-card">
                          <span className="total-label-tag">VALOR GLOBAL DO PROJETO</span>
                          <h3 className="total-number-display">
                            {totalCalculado > 0 ? formatarMoeda(totalCalculado) : "R$ XXX.XXX"}
                          </h3>
                          <p className="total-notes">
                            Valores apresentados conforme escopo contratado, incluindo fabricação, montagem e garantia.
                          </p>
                          <div className="total-guarantee-pill">
                            <span>GARANTIA OFICIAL DE 5 ANOS</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">Valores apresentados conforme escopo contratado.</span>
                    <span className="footer-page-indicator">11</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 13: LINHA PREMIUM ──
          if (slide.type === "premium") {
            const specsPremium = [
              { title: "Ferragens Häfele", desc: "Amortecimento suave e alta resistência." },
              { title: "MDF 15 mm", desc: "Estrutura robusta com acabamento melamínico." },
              { title: "Aplicativo de Acompanhamento", desc: "Acompanhe cada etapa da montagem em tempo real." },
              { title: "Seguro de Execução", desc: "Cobertura total durante toda a instalação." },
              { title: "Preparação do Ambiente", desc: "Proteção completa de pisos com salva-piso." },
              { title: "Garantia de 5 anos", desc: "Segurança e tranquilidade comprovadas." },
              { title: "ART do Responsável Técnico", desc: "Emissão de responsabilidade técnica oficial." },
              { title: "Parcelamento Facilitado", desc: "Condições especiais em até 6x sem juros." },
            ];

            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">13</span>
                  <span className="slide-title-label">Especificação — Linha Premium</span>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="slide-top-bar">
                    <span className="top-bar-category">ESPECIFICAÇÕES TÉCNICAS</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  <div className="specs-layout-wrapper">
                    <div className="specs-header-box">
                      <span className="specs-badge">LINHA PADRÃO EXPLAN</span>
                      <h2 className="specs-main-title">Linha Premium</h2>
                      <p className="specs-subtitle">
                        Uma especificação equilibrada entre desempenho, conforto e acabamento.
                      </p>
                    </div>

                    <div className="specs-grid-container">
                      {specsPremium.map((spec, i) => (
                        <div key={i} className="spec-card-item">
                          <div className="spec-card-dot" />
                          <div className="spec-card-text">
                            <span className="spec-card-title">{spec.title}</span>
                            <span className="spec-card-desc">{spec.desc}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">EXPLAN MÓVEIS PLANEJADOS — LINHA PREMIUM</span>
                    <span className="footer-page-indicator">13</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 14: LINHA MASTER ──
          if (slide.type === "master") {
            const specsMaster = [
              { title: "Ferragens Blum", desc: "Top de linha mundial com fechamento ultra-suave." },
              { title: "MDF 18 mm", desc: "Corpo e caixaria reforçados de alta densidade." },
              { title: "Pré-montagem na Fábrica", desc: "Ajustes milimétricos testados antes do envio." },
              { title: "Controle de Qualidade Total", desc: "Inspeção rigorosa em 100% das peças." },
              { title: "Seguro de Execução", desc: "Segurança completa no transporte e instalação." },
              { title: "Preparação Completa", desc: "Proteção total com salva-piso e limpeza pós-obra." },
              { title: "ART do Responsável Técnico", desc: "Responsabilidade técnica de engenharia e arquitetura." },
              { title: "Garantia Master de 5 Anos", desc: "Assistência prioritária e suporte dedicado." },
            ];

            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">14</span>
                  <span className="slide-title-label">Especificação — Linha Master</span>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="slide-top-bar">
                    <span className="top-bar-category">ESPECIFICAÇÕES TÉCNICAS SUPERIORES</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  <div className="specs-layout-wrapper">
                    <div className="specs-header-box master">
                      <span className="specs-badge gold">ALTA PERFORMANCE</span>
                      <h2 className="specs-main-title">Linha Master</h2>
                      <p className="specs-subtitle">
                        Uma especificação superior para projetos que exigem mais desempenho e controle.
                      </p>
                    </div>

                    <div className="specs-grid-container">
                      {specsMaster.map((spec, i) => (
                        <div key={i} className="spec-card-item master">
                          <div className="spec-card-dot gold" />
                          <div className="spec-card-text">
                            <span className="spec-card-title">{spec.title}</span>
                            <span className="spec-card-desc">{spec.desc}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">EXPLAN MÓVEIS PLANEJADOS — LINHA MASTER</span>
                    <span className="footer-page-indicator">14</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 15: FORMA DE PAGAMENTO ──
          if (slide.type === "pagamento") {
            const etapasPagamento = [
              { num: "1", title: "NA ASSINATURA DO CONTRATO", defaultPct: "30%" },
              { num: "2", title: "APÓS A APROVAÇÃO DO CADERNO TÉCNICO", defaultPct: "20%" },
              { num: "3", title: "NO INÍCIO DA FABRICAÇÃO", defaultPct: "20%" },
              { num: "4", title: "DURANTE A EXECUÇÃO", defaultPct: "10%" },
              { num: "5", title: "NO INÍCIO DA INSTALAÇÃO", defaultPct: "10%" },
              { num: "6", title: "APÓS A ENTREGA E APROVAÇÃO FINAL", defaultPct: "10%" },
            ];

            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">15</span>
                  <span className="slide-title-label">Forma de Pagamento</span>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="slide-top-bar">
                    <span className="top-bar-category">CONDIÇÕES COMERCIAIS</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  <div className="pagamento-layout-wrap">
                    <div className="pagamento-header-box">
                      <h2 className="pagamento-main-title">Forma de Pagamento</h2>
                      <p className="pagamento-sub-desc">
                        O investimento é dividido em seis etapas, acompanhando o avanço do projeto e da execução.
                      </p>
                    </div>

                    <div className="pagamento-steps-list">
                      {etapasPagamento.map((p) => (
                        <div key={p.num} className="pagamento-step-card">
                          <div className="pag-num-badge">{p.num}</div>
                          <div className="pag-info-block">
                            <span
                              className="pag-pct-editable"
                              contentEditable
                              suppressContentEditableWarning
                            >
                              {p.defaultPct}
                            </span>
                            <span className="pag-title-text">{p.title}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">Percentuais definidos conforme condições comerciais do projeto.</span>
                    <span className="footer-page-indicator">15</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 16: CONTATO ──
          if (slide.type === "contato") {
            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">16</span>
                  <span className="slide-title-label">Contato & Canais</span>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="slide-top-bar">
                    <span className="top-bar-category">EXPLAN MÓVEIS PLANEJADOS</span>
                    <img src="/imagens-explan/Explan.png" alt="Explan" className="top-bar-logo" />
                  </div>

                  <div className="contato-split-layout">
                    <div className="contato-visual-box" id={`zone-${slide.id}`}>
                      <div className="drag-helper-badge">Arraste para ajustar</div>
                    </div>

                    <div className="contato-info-box">
                      <div className="contato-manifesto">
                        <h2 className="manifesto-headline">
                          Projetos pensados para além do agora.
                        </h2>
                        <p className="manifesto-body">
                          A Explan conduz cada escolha com clareza, precisão e atenção aos detalhes, transformando ambientes em espaços que fazem sentido para a vida.
                        </p>
                      </div>

                      <div className="contato-channels-list">
                        <div className="channel-item">
                          <span className="channel-label">Empresa</span>
                          <span className="channel-value">Explan | Móveis Planejados</span>
                        </div>
                        <div className="channel-item">
                          <span className="channel-label">Localização</span>
                          <span className="channel-value">Goiânia | GO</span>
                        </div>
                        <div className="channel-item">
                          <span className="channel-label">Atendimento</span>
                          <span className="channel-value">(62) 99999-0000</span>
                        </div>
                        <div className="channel-item">
                          <span className="channel-label">Website</span>
                          <span className="channel-value">explanmoveisplanejados.com.br</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">GOIÂNIA — GOIÁS</span>
                    <span className="footer-page-indicator">16</span>
                  </div>
                </div>
              </section>
            );
          }

          // ── SLIDE 17: AGRADECIMENTO FINAL ──
          if (slide.type === "agradecimento") {
            return (
              <section key={slide.id} id={slide.id} className="slide-deck-item">
                <div className="slide-meta-header">
                  <span className="slide-number-badge">17</span>
                  <span className="slide-title-label">Agradecimento Final</span>
                </div>

                <div className="slide-canvas slide-editorial-light">
                  <div className="agradecimento-grid-layout">
                    <div className="agradecimento-text-column">
                      <div className="thanks-header">
                        <h2 className="thanks-big-title">OBRIGADO!</h2>
                      </div>

                      <div className="thanks-message-body">
                        <p className="thanks-lead">
                          Agradecemos a confiança em nosso trabalho.
                        </p>
                        <p className="thanks-p">
                          Estamos à disposição para conduzir cada etapa do seu projeto com clareza, cuidado e transparência.
                        </p>
                        <p className="thanks-p">
                          Esperamos em breve transformar suas escolhas em um ambiente pensado para além do agora.
                        </p>
                      </div>

                      <div className="thanks-signature-block">
                        <span className="sig-corp">ATENCIOSAMENTE, EQUIPE EXPLAN</span>
                        <span className="sig-sub">QUALIDADE, TRANSPARÊNCIA E EXCELÊNCIA NA EXECUÇÃO</span>
                        <span className="sig-date">{dataOrcamento} | GOIÂNIA - GO</span>
                      </div>
                    </div>

                    <div className="agradecimento-photo-column" id={`zone-${slide.id}`}>
                      <div className="drag-helper-badge">Arraste para ajustar foto final</div>
                    </div>
                  </div>

                  <div className="slide-bottom-bar">
                    <span className="footer-brand-text">EXPLAN MÓVEIS PLANEJADOS</span>
                    <span className="footer-page-indicator">17</span>
                  </div>
                </div>
              </section>
            );
          }

          return null;
        })}
      </main>

      <style jsx>{styles}</style>
    </div>
  );
}

// ── ESTILOS COMPLETOS DO TEMPLATE DE APRESENTAÇÃO ──
const styles = `
  /* ── VARIÁVEIS DO DESIGN SYSTEM EXPLAN & PDF ── */
  :root {
    --olive: #41422F;
    --olive-dark: #2E2F21;
    --olive-black: #1F2018;
    --cream: #EBE6DD;
    --cream-light: #F5F2ED;
    --cream-dark: #D8D4CC;
    --green: #6B8E5E;
    --gold: #9F7A55;
    --gold-light: #B8936D;
    --text: #212121;
    --text-muted: #797068;
    --border: rgba(65, 66, 47, 0.14);
    --font-archivo: 'Archivo', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  /* ── LAYOUT GLOBAL ── */
  .apresentacao-root {
    background: #1e1e1e;
    min-height: 100vh;
    font-family: var(--font-archivo);
    color: var(--text);
  }

  /* ── TOOLBAR SUPERIOR ── */
  .top-toolbar {
    background: var(--olive-dark);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    position: sticky;
    top: 0;
    z-index: 100;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  }
  .toolbar-container {
    max-width: 1400px;
    margin: 0 auto;
    padding: 12px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .brand-group {
    display: flex;
    align-items: center;
    gap: 14px;
  }
  .brand-logo {
    height: 32px;
    object-fit: contain;
    filter: brightness(0) invert(1);
  }
  .brand-divider {
    width: 1px;
    height: 24px;
    background: rgba(255, 255, 255, 0.2);
  }
  .brand-titles {
    display: flex;
    flex-direction: column;
  }
  .brand-name {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: #fff;
  }
  .page-subtitle {
    font-size: 11px;
    color: var(--cream-dark);
    letter-spacing: 0.04em;
  }

  .slide-selector {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .selector-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.6);
  }
  .select-slide-dropdown {
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #fff;
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-family: inherit;
    cursor: pointer;
  }
  .select-slide-dropdown option {
    background: var(--olive-dark);
    color: #fff;
  }

  .toolbar-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .btn-tool {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 50px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    border: none;
    transition: all 0.2s ease;
    text-decoration: none;
  }
  .btn-outline {
    background: rgba(255, 255, 255, 0.1);
    color: var(--cream-light);
    border: 1px solid rgba(255, 255, 255, 0.25);
  }
  .btn-outline:hover {
    background: rgba(255, 255, 255, 0.2);
  }
  .btn-primary {
    background: var(--green);
    color: #fff;
  }
  .btn-primary:hover {
    background: #5a7b4f;
  }
  .btn-secondary {
    background: #fff;
    color: var(--olive-dark);
  }
  .btn-secondary:hover {
    background: var(--cream-light);
  }

  /* ── DECK CONTAINER DOS SLIDES ── */
  .deck-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 40px 20px 80px;
    display: flex;
    flex-direction: column;
    gap: 48px;
    align-items: center;
  }

  .slide-deck-item {
    width: 100%;
    max-width: 1120px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .slide-meta-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 4px;
  }
  .slide-number-badge {
    background: rgba(255, 255, 255, 0.15);
    color: var(--cream-light);
    font-size: 11px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 4px;
    letter-spacing: 0.05em;
  }
  .slide-title-label {
    color: rgba(255, 255, 255, 0.7);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.04em;
    flex: 1;
    margin-left: 10px;
  }
  .slide-controls {
    display: flex;
    gap: 8px;
  }
  .btn-slide-action {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.85);
    font-size: 11px;
    font-weight: 600;
    padding: 4px 12px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .btn-slide-action:hover {
    background: rgba(255, 255, 255, 0.25);
    color: #fff;
  }
  .btn-add-extra {
    background: rgba(107, 142, 94, 0.3);
    border-color: var(--green);
    color: #a4d197;
  }
  .btn-add-extra:hover {
    background: var(--green);
    color: #fff;
  }
  .btn-danger {
    background: rgba(192, 57, 43, 0.2);
    border-color: rgba(192, 57, 43, 0.5);
    color: #ff9999;
  }
  .btn-danger:hover {
    background: #c0392b;
    color: #fff;
  }

  /* ── CANVAS DO SLIDE (16:9 WIDESCREEN) ── */
  .slide-canvas {
    width: 100%;
    aspect-ratio: 16 / 9;
    background: #fff;
    border-radius: 6px;
    overflow: hidden;
    position: relative;
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.35);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  /* ── BARRAS PADRÃO DO SLIDE (TOP & BOTTOM) ── */
  .slide-top-bar {
    padding: 16px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid rgba(65, 66, 47, 0.08);
    background: #fff;
    z-index: 10;
  }
  .slide-top-bar.dark-mode {
    background: var(--olive-dark);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
  .top-bar-category {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.15em;
    color: var(--gold);
    text-transform: uppercase;
  }
  .slide-top-bar.dark-mode .top-bar-category {
    color: var(--cream-dark);
  }
  .top-bar-logo {
    height: 22px;
    object-fit: contain;
  }
  .top-bar-logo.invert {
    filter: brightness(0) invert(1);
  }

  .slide-bottom-bar {
    padding: 12px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid rgba(65, 66, 47, 0.08);
    background: var(--cream-light);
    z-index: 10;
  }
  .slide-bottom-bar.dark-mode {
    background: var(--olive-black);
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }
  .footer-brand-text {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: var(--text-muted);
    text-transform: uppercase;
  }
  .footer-page-indicator {
    font-size: 11px;
    font-weight: 700;
    color: var(--gold);
  }

  /* ── ESTILO SLIDE 1: CAPA ── */
  .slide-cover-style {
    background: var(--olive-dark);
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cover-bg-image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0.45;
  }
  .cover-dark-gradient {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(31,32,24,0.85) 0%, rgba(65,66,47,0.7) 100%);
    z-index: 1;
  }
  .cover-inner-content {
    position: relative;
    z-index: 2;
    text-align: center;
    color: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px 20px;
    width: 100%;
    max-width: 900px;
  }
  .mobile-rotate-pill {
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.25);
    padding: 6px 18px;
    border-radius: 50px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    margin-bottom: 24px;
  }
  .cover-logo-wrapper {
    margin-bottom: 20px;
  }
  .cover-logo-img {
    height: 48px;
    filter: brightness(0) invert(1);
  }
  .cover-welcome-track {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 12px;
  }
  .line-accent {
    width: 36px;
    height: 1px;
    background: var(--gold-light);
  }
  .welcome-text {
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.25em;
    color: var(--cream-dark);
  }
  .cover-main-title {
    font-size: 32px;
    font-weight: 300;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    margin-bottom: 24px;
    line-height: 1.2;
    color: #fff;
  }
  .cover-client-box {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    padding: 10px 28px;
    border-radius: 4px;
    margin-bottom: 24px;
  }
  .client-name-editable {
    font-size: 18px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: var(--cream-light);
    outline: none;
  }
  .cover-footer-date {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.6);
    letter-spacing: 0.15em;
  }

  /* ── ESTILO SLIDE 2: SUMÁRIO ── */
  .slide-editorial-light {
    background: var(--cream-light);
  }
  .sumario-content-wrap {
    padding: 24px 60px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .editorial-main-title {
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: var(--olive-dark);
    margin-bottom: 28px;
    border-left: 4px solid var(--gold);
    padding-left: 14px;
  }
  .sumario-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 40px;
  }
  .sumario-col {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .sumario-line {
    display: flex;
    align-items: baseline;
    font-size: 13px;
    font-weight: 500;
    color: var(--text);
  }
  .sumario-text {
    white-space: nowrap;
    letter-spacing: 0.05em;
  }
  .sumario-dots {
    flex: 1;
    border-bottom: 1px dotted rgba(65, 66, 47, 0.35);
    margin: 0 8px;
    min-width: 20px;
  }
  .sumario-num {
    font-weight: 700;
    color: var(--gold);
    letter-spacing: 0.05em;
  }

  /* ── ESTILO SLIDE 3: QUEM SOMOS ── */
  .slide-dark-luxury {
    background: var(--olive-dark);
    color: #fff;
  }
  .quemsomos-container {
    padding: 24px 50px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 28px;
  }
  .quemsomos-quote-banner {
    border-bottom: 1px solid rgba(255, 255, 255, 0.15);
    padding-bottom: 16px;
  }
  .quote-text {
    font-size: 20px;
    font-weight: 300;
    letter-spacing: 0.08em;
    line-height: 1.4;
    color: var(--cream-light);
    text-transform: uppercase;
  }
  .pillars-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
  }
  .pillar-card {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    padding: 18px 22px;
    border-radius: 6px;
  }
  .pillar-tag {
    display: block;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: var(--gold-light);
    margin-bottom: 8px;
    text-transform: uppercase;
  }
  .pillar-desc {
    font-size: 13px;
    line-height: 1.5;
    color: rgba(255, 255, 255, 0.85);
    font-weight: 300;
  }

  /* ── ESTILO SLIDE 4: AMBIENTES CONTEMPLADOS & ESCOPO ── */
  .escopo-grid-layout {
    padding: 24px 50px;
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 36px;
  }
  .escopo-column {
    background: #fff;
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 22px 26px;
    display: flex;
    flex-direction: column;
    box-shadow: 0 4px 16px rgba(65, 66, 47, 0.05);
  }
  .escopo-column.highlight-col {
    background: #faf8f5;
    border-color: rgba(107, 142, 94, 0.3);
  }
  .escopo-header-box {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 18px;
    border-bottom: 1px solid var(--border);
    padding-bottom: 12px;
  }
  .escopo-icon-circle {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--cream);
    color: var(--olive);
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .escopo-icon-circle.green {
    background: rgba(107, 142, 94, 0.2);
    color: var(--green);
  }
  .escopo-col-title {
    font-size: 16px;
    font-weight: 700;
    color: var(--olive-dark);
  }
  .escopo-items-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
    font-size: 13px;
    color: var(--text);
  }
  .escopo-item {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .bullet-dash {
    color: var(--gold);
    font-weight: bold;
  }
  .check-mark {
    color: var(--green);
    font-weight: bold;
  }

  /* ── ESTILO SLIDE 5: DESCRIÇÃO DO PROJETO ── */
  .descricao-split-layout {
    padding: 20px 40px;
    flex: 1;
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    gap: 32px;
    align-items: center;
  }
  .descricao-text-side {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .section-mini-tag {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.15em;
    color: var(--gold);
  }
  .descricao-headline {
    font-size: 22px;
    font-weight: 700;
    color: var(--olive-dark);
    line-height: 1.3;
  }
  .descricao-body-editable {
    font-size: 13px;
    line-height: 1.6;
    color: #4a4a4a;
    display: flex;
    flex-direction: column;
    gap: 10px;
    outline: none;
  }
  .descricao-visual-side {
    height: 100%;
    min-height: 340px;
    position: relative;
    border-radius: 6px;
    overflow: hidden;
    background: var(--cream-dark);
    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
  }
  .render-viewport {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }

  /* ── ESTILO SLIDE 6: ETAPAS DE EXECUÇÃO ── */
  .etapas-main-wrap {
    padding: 16px 40px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .etapas-header-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    border-bottom: 1px solid var(--border);
    padding-bottom: 10px;
  }
  .etapas-title {
    font-size: 20px;
    font-weight: 700;
    color: var(--olive-dark);
    letter-spacing: 0.08em;
  }
  .etapas-pills-flow {
    display: flex;
    gap: 6px;
  }
  .etapa-flow-step {
    display: flex;
    align-items: center;
    gap: 4px;
    background: #fff;
    border: 1px solid var(--border);
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 10px;
  }
  .step-badge {
    font-weight: 700;
    color: var(--gold);
  }
  .step-name {
    font-weight: 500;
    color: var(--text);
  }
  .etapas-cards-list {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .etapa-detail-row {
    display: flex;
    align-items: center;
    gap: 14px;
    background: #fff;
    border: 1px solid var(--border);
    padding: 7px 14px;
    border-radius: 4px;
  }
  .etapa-num-circle {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--gold);
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .etapa-text-block {
    font-size: 12px;
    line-height: 1.4;
    color: var(--text);
  }
  .etapa-block-title {
    color: var(--olive-dark);
  }
  .etapa-block-desc {
    color: #555;
  }

  /* ── ESTILO SLIDES DE AMBIENTES (RENDERS) ── */
  .slide-render-card {
    background: #000;
    display: flex;
    flex-direction: column;
  }
  .render-main-zone {
    flex: 1;
    position: relative;
    background: #2a2a2a;
    overflow: hidden;
  }
  .drag-helper-badge {
    position: absolute;
    top: 10px;
    left: 10px;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    color: rgba(255, 255, 255, 0.7);
    font-size: 10px;
    padding: 4px 10px;
    border-radius: 4px;
    pointer-events: none;
    z-index: 5;
  }
  .slide-room-banner {
    background: var(--olive-dark);
    padding: 16px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #fff;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    z-index: 10;
  }
  .banner-left {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .banner-room-title {
    font-size: 20px;
    font-weight: 300;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--cream-light);
  }
  .banner-room-sub {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: var(--gold-light);
  }
  .banner-right {
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .banner-brand {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    color: rgba(255, 255, 255, 0.5);
  }
  .banner-page-num {
    font-size: 12px;
    font-weight: 700;
    color: var(--gold);
  }

  /* ── ALÇAS DE REDIMENSIONAMENTO (RESIZE HANDLES) ── */
  .resize-handle {
    position: absolute;
    width: 14px;
    height: 14px;
    background: var(--green);
    border: 2px solid #fff;
    border-radius: 3px;
    z-index: 20;
    touch-action: none;
  }
  .resize-handle.nw { cursor: nw-resize; }
  .resize-handle.ne { cursor: ne-resize; }
  .resize-handle.sw { cursor: sw-resize; }
  .resize-handle.se { cursor: se-resize; }

  /* ── ESTILO SLIDE 11: INVESTIMENTO ── */
  .investimento-layout {
    padding: 20px 48px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .investimento-header {
    border-bottom: 1px solid var(--border);
    padding-bottom: 10px;
    margin-bottom: 14px;
  }
  .investimento-main-title {
    font-size: 24px;
    font-weight: 700;
    color: var(--olive-dark);
    letter-spacing: 0.06em;
  }
  .investimento-sub-title {
    font-size: 12px;
    color: var(--text-muted);
  }
  .investimento-split {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 32px;
    align-items: center;
  }
  .investimento-list-side {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .investimento-row {
    background: #fff;
    border: 1px solid var(--border);
    padding: 10px 16px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .inv-row-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .inv-room-name {
    font-size: 14px;
    font-weight: 700;
    color: var(--olive-dark);
  }
  .inv-room-desc {
    font-size: 11px;
    color: #666;
  }
  .inv-row-price {
    font-size: 15px;
    font-weight: 700;
    color: var(--gold);
    letter-spacing: 0.04em;
  }

  .investimento-card-side {
    display: flex;
    justify-content: center;
  }
  .total-box-card {
    background: var(--olive-dark);
    color: #fff;
    border-radius: 8px;
    padding: 28px 24px;
    text-align: center;
    width: 100%;
    box-shadow: 0 8px 30px rgba(46, 47, 33, 0.25);
  }
  .total-label-tag {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.15em;
    color: var(--gold-light);
    display: block;
    margin-bottom: 8px;
  }
  .total-number-display {
    font-size: 32px;
    font-weight: 700;
    color: #fff;
    margin-bottom: 12px;
    letter-spacing: 0.05em;
  }
  .total-notes {
    font-size: 11px;
    line-height: 1.4;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 16px;
  }
  .total-guarantee-pill {
    background: rgba(107, 142, 94, 0.3);
    border: 1px solid var(--green);
    color: #b3dfa6;
    font-size: 11px;
    font-weight: 700;
    padding: 6px 14px;
    border-radius: 50px;
    display: inline-block;
  }

  /* ── ESTILO SLIDES 13 & 14: LINHA PREMIUM E MASTER ── */
  .specs-layout-wrapper {
    padding: 20px 48px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .specs-header-box {
    border-bottom: 1px solid var(--border);
    padding-bottom: 12px;
  }
  .specs-badge {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.15em;
    color: var(--green);
    text-transform: uppercase;
    display: block;
    margin-bottom: 4px;
  }
  .specs-badge.gold {
    color: var(--gold);
  }
  .specs-main-title {
    font-size: 26px;
    font-weight: 700;
    color: var(--olive-dark);
  }
  .specs-subtitle {
    font-size: 13px;
    color: var(--text-muted);
  }
  .specs-grid-container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px 24px;
  }
  .spec-card-item {
    background: #fff;
    border: 1px solid var(--border);
    padding: 10px 14px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .spec-card-item.master {
    border-left: 4px solid var(--gold);
  }
  .spec-card-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--green);
    flex-shrink: 0;
  }
  .spec-card-dot.gold {
    background: var(--gold);
  }
  .spec-card-text {
    display: flex;
    flex-direction: column;
  }
  .spec-card-title {
    font-size: 13px;
    font-weight: 700;
    color: var(--olive-dark);
  }
  .spec-card-desc {
    font-size: 11px;
    color: #666;
  }

  /* ── ESTILO SLIDE 15: FORMA DE PAGAMENTO ── */
  .pagamento-layout-wrap {
    padding: 20px 48px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .pagamento-header-box {
    border-bottom: 1px solid var(--border);
    padding-bottom: 10px;
  }
  .pagamento-main-title {
    font-size: 24px;
    font-weight: 700;
    color: var(--olive-dark);
  }
  .pagamento-sub-desc {
    font-size: 12px;
    color: var(--text-muted);
  }
  .pagamento-steps-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .pagamento-step-card {
    background: #fff;
    border: 1px solid var(--border);
    padding: 9px 16px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    gap: 16px;
  }
  .pag-num-badge {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--gold);
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .pag-info-block {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 13px;
  }
  .pag-pct-editable {
    font-weight: 700;
    color: var(--gold);
    font-size: 15px;
    outline: none;
    border-bottom: 1px dashed var(--gold);
  }
  .pag-title-text {
    font-weight: 600;
    color: var(--olive-dark);
    letter-spacing: 0.04em;
  }

  /* ── ESTILO SLIDE 16: CONTATO ── */
  .contato-split-layout {
    padding: 24px 48px;
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 36px;
    align-items: center;
  }
  .contato-visual-box {
    height: 100%;
    min-height: 320px;
    border-radius: 6px;
    overflow: hidden;
    position: relative;
    background: var(--cream-dark);
  }
  .contato-info-box {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .manifesto-headline {
    font-size: 22px;
    font-weight: 700;
    color: var(--olive-dark);
    line-height: 1.3;
    margin-bottom: 8px;
  }
  .manifesto-body {
    font-size: 13px;
    line-height: 1.6;
    color: #555;
  }
  .contato-channels-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    background: #fff;
    border: 1px solid var(--border);
    padding: 14px 18px;
    border-radius: 6px;
  }
  .channel-item {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    border-bottom: 1px solid rgba(65, 66, 47, 0.06);
    padding-bottom: 6px;
  }
  .channel-item:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
  .channel-label {
    font-weight: 600;
    color: var(--text-muted);
  }
  .channel-value {
    font-weight: 600;
    color: var(--olive-dark);
  }

  /* ── ESTILO SLIDE 17: AGRADECIMENTO FINAL ── */
  .agradecimento-grid-layout {
    padding: 24px 48px;
    flex: 1;
    display: grid;
    grid-template-columns: 1.2fr 1fr;
    gap: 36px;
    align-items: center;
  }
  .agradecimento-text-column {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .thanks-big-title {
    font-size: 34px;
    font-weight: 700;
    color: var(--olive-dark);
    letter-spacing: 0.1em;
  }
  .thanks-message-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .thanks-lead {
    font-size: 15px;
    font-weight: 600;
    color: var(--olive-dark);
  }
  .thanks-p {
    font-size: 13px;
    line-height: 1.6;
    color: #555;
  }
  .thanks-signature-block {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 8px;
    border-top: 1px solid var(--border);
    padding-top: 14px;
  }
  .sig-corp {
    font-size: 12px;
    font-weight: 700;
    color: var(--olive-dark);
    letter-spacing: 0.1em;
  }
  .sig-sub {
    font-size: 10px;
    font-weight: 600;
    color: var(--gold);
    letter-spacing: 0.08em;
  }
  .sig-date {
    font-size: 11px;
    color: var(--text-muted);
    letter-spacing: 0.06em;
  }
  .agradecimento-photo-column {
    height: 100%;
    min-height: 340px;
    border-radius: 6px;
    overflow: hidden;
    position: relative;
    background: var(--cream-dark);
  }

  /* ── IMPRESSÃO & EXPORTAÇÃO PDF ── */
  @page {
    size: A4 landscape;
    margin: 0;
  }

  @media print {
    body, .apresentacao-root {
      background: #fff !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    .top-toolbar, .slide-meta-header, .drag-helper-badge, .resize-handle {
      display: none !important;
    }
    .deck-container {
      padding: 0 !important;
      margin: 0 !important;
      gap: 0 !important;
      max-width: 100% !important;
      display: block !important;
    }
    .slide-deck-item {
      page-break-after: always;
      page-break-inside: avoid;
      width: 297mm !important;
      height: 210mm !important;
      margin: 0 !important;
      padding: 0 !important;
      max-width: none !important;
    }
    .slide-canvas {
      width: 297mm !important;
      height: 210mm !important;
      border-radius: 0 !important;
      box-shadow: none !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }

  /* ── RESPONSIVIDADE MOBILE / TABLET ── */
  @media (max-width: 900px) {
    .deck-container {
      padding: 20px 10px;
      gap: 32px;
    }
    .toolbar-container {
      flex-direction: column;
      gap: 12px;
    }
    .slide-selector {
      width: 100%;
      justify-content: space-between;
    }
    .select-slide-dropdown {
      flex: 1;
    }
    .sumario-grid, .pillars-grid, .escopo-grid-layout, .descricao-split-layout, .investimento-split, .specs-grid-container, .contato-split-layout, .agradecimento-grid-layout {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    .etapas-pills-flow {
      display: none;
    }
    .cover-main-title {
      font-size: 22px;
    }
  }
`;
