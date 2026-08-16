"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useOrcamento } from "@/lib/store";

function formatarMoeda(val: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(val || 0);
}

interface AmbienteItem {
  id: string;
  nome: string;
  total: number;
}

export default function ApresentacaoContent() {
  const { cliente, ambientes: storeAmbientes } = useOrcamento();

  // Estados locais para edição manual dos campos variáveis
  const [mesAno, setMesAno] = useState("AGOSTO / 2026");
  const [cidade, setCidade] = useState("GOIÂNIA");
  const [uf, setUf] = useState("GO");
  const [prazo, setPrazo] = useState("65");
  const [descricao, setDescricao] = useState(
    "Trata-se de um projeto residencial de móveis planejados de alto padrão, contemplando os ambientes com marcenaria sob medida, considerando o fluxo interno, a rotina dos moradores e a integração harmoniosa entre os espaços com máxima funcionalidade e sofisticação."
  );

  const [ambientes, setAmbientes] = useState<AmbienteItem[]>([]);
  const [parcelas, setParcelas] = useState(6);

  const [pagamentos, setPagamentos] = useState<string[]>([
    "x% NA ASSINATURA DO CONTRATO",
    "x% APÓS A APROVAÇÃO DO CADERNO TÉCNICO",
    "x% NO INÍCIO DA FABRICAÇÃO",
    "x% DURANTE A EXECUÇÃO",
    "x% NO INÍCIO DA INSTALAÇÃO",
    "x% APÓS A ENTREGA E APROVAÇÃO FINAL",
  ]);

  // Estados de processamento & Preview
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [previewSlides, setPreviewSlides] = useState<string[]>([]);
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Inicializar com dados do store
  useEffect(() => {
    if (storeAmbientes && storeAmbientes.length > 0) {
      setAmbientes(
        storeAmbientes.map((a, idx) => ({
          id: a.id ? `${a.id}_${idx}` : `amb_${idx}_${Date.now()}`,
          nome: a.nome || `Ambiente ${idx + 1}`,
          total: a.total || 0,
        }))
      );
    } else {
      setAmbientes([
        { id: "1", nome: "Sala de Estar + Hall", total: 48500 },
        { id: "2", nome: "Sala de Jantar + Cozinha Integrada", total: 62000 },
        { id: "3", nome: "Suíte Master", total: 54000 },
        { id: "4", nome: "Dormitórios 01 e 02", total: 38000 },
        { id: "5", nome: "Varanda Gourmet + Área de Serviço", total: 29500 },
      ]);
    }

    if (cliente?.prazo) {
      setPrazo(cliente.prazo.replace(/\D/g, "") || "65");
    }
  }, [storeAmbientes, cliente]);

  // Total calculado
  const totalCalculado = ambientes.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
  const valorParcela = parcelas > 0 ? totalCalculado / parcelas : totalCalculado;

  // Handlers para manipular lista de ambientes
  const handleAddAmbiente = () => {
    const newId = `amb_${Date.now()}`;
    setAmbientes([...ambientes, { id: newId, nome: "Novo Ambiente", total: 0 }]);
  };

  const handleRemoveAmbiente = (id: string) => {
    setAmbientes(ambientes.filter((a) => a.id !== id));
  };

  const handleUpdateAmbiente = (id: string, field: "nome" | "total", val: any) => {
    setAmbientes(
      ambientes.map((a) => {
        if (a.id === id) {
          return { ...a, [field]: field === "total" ? Number(val) || 0 : val };
        }
        return a;
      })
    );
  };

  const handleUpdatePagamento = (idx: number, val: string) => {
    const updated = [...pagamentos];
    updated[idx] = val;
    setPagamentos(updated);
  };

  // Gerar payload consolidado
  const getPayload = () => ({
    mes_ano: mesAno,
    data: mesAno,
    cidade,
    uf,
    prazo,
    descricao,
    ambientes,
    total: totalCalculado,
    parcelas,
    pagamento_etapas: pagamentos,
  });

  // Ação de Geração / Visualização / Download
  const handleExecAction = async (actionType: "preview" | "pptx" | "pdf") => {
    setLoadingAction(actionType);
    setStatusMsg("Processando arquivo com base no template oficial...");

    try {
      const payload = getPayload();
      const res = await fetch(`/api/gerar-proposta?format=${actionType}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Erro na resposta do servidor.");
      }

      const data = await res.json();

      if (data.status === "error") {
        throw new Error(data.message || "Falha ao gerar proposta.");
      }

      if (actionType === "preview") {
        setPreviewSlides(data.slides || []);
        setActiveSlideIdx(0);
        setIsModalOpen(true);
        setStatusMsg(null);
      } else if (actionType === "pptx" || actionType === "pdf") {
        // Disparar download direto
        const link = document.createElement("a");
        link.href = data.file_url;
        link.download = `Proposta_Explan_${actionType.toUpperCase()}_${Date.now()}.${actionType}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setStatusMsg(`Download do ${actionType.toUpperCase()} iniciado com sucesso!`);
        setTimeout(() => setStatusMsg(null), 4000);
      }
    } catch (err: any) {
      console.error(err);
      setStatusMsg(`Erro: ${err.message || "Não foi possível gerar a proposta."}`);
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <div className="apresentacao-root">
      {/* ── BARRA SUPERIOR FIXA ── */}
      <header className="top-toolbar">
        <div className="toolbar-left">
          <Link href="/editor" className="nav-back-link">
            ← Voltar ao Editor
          </Link>
          <span className="divider-vert"></span>
          <div className="toolbar-brand">
            <span className="brand-logo">explan</span>
            <span className="brand-badge">PROPOSTA COMERCIAL</span>
          </div>
        </div>

        <div className="toolbar-center">
          <span className="total-indicator">
            Investimento Total: <strong>{formatarMoeda(totalCalculado)}</strong>
          </span>
        </div>

        <div className="toolbar-right">
          <button
            type="button"
            className="btn-action btn-preview"
            onClick={() => handleExecAction("preview")}
            disabled={loadingAction !== null}
          >
            {loadingAction === "preview" ? "Gerando Preview..." : "👁 Visualizar Proposta"}
          </button>

          <button
            type="button"
            className="btn-action btn-pptx"
            onClick={() => handleExecAction("pptx")}
            disabled={loadingAction !== null}
          >
            {loadingAction === "pptx" ? "Baixando PPTX..." : "📥 Baixar PowerPoint (.PPTX)"}
          </button>

          <button
            type="button"
            className="btn-action btn-pdf"
            onClick={() => handleExecAction("pdf")}
            disabled={loadingAction !== null}
          >
            {loadingAction === "pdf" ? "Baixando PDF..." : "📄 Baixar PDF"}
          </button>
        </div>
      </header>

      {/* Status banner */}
      {statusMsg && <div className="status-banner">{statusMsg}</div>}

      {/* ── CONTEÚDO PRINCIPAL: FORMULÁRIO DE EDIÇÃO ── */}
      <main className="form-main-container">
        <div className="form-intro">
          <h1>Editor da Proposta Comercial</h1>
          <p>
            Edite os campos variáveis abaixo. O sistema injetará estes dados diretamente no
            template original da Explan, garantindo 100% de fidelidade visual ao modelo de apresentação.
          </p>
        </div>

        <div className="cards-grid">
          {/* CARD 1: DADOS GERAIS */}
          <section className="editor-card">
            <div className="card-header">
              <span className="card-num">01</span>
              <h2>Dados Gerais & Capa</h2>
            </div>
            <div className="card-body">
              <div className="field-row">
                <div className="field-group">
                  <label>Mês / Ano da Proposta</label>
                  <input
                    type="text"
                    value={mesAno}
                    onChange={(e) => setMesAno(e.target.value)}
                    placeholder="Ex: AGOSTO / 2026"
                  />
                </div>

                <div className="field-group">
                  <label>Prazo de Fabricação (dias úteis)</label>
                  <input
                    type="text"
                    value={prazo}
                    onChange={(e) => setPrazo(e.target.value)}
                    placeholder="Ex: 65"
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field-group">
                  <label>Cidade</label>
                  <input
                    type="text"
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    placeholder="Ex: GOIÂNIA"
                  />
                </div>

                <div className="field-group">
                  <label>UF</label>
                  <input
                    type="text"
                    value={uf}
                    onChange={(e) => setUf(e.target.value)}
                    placeholder="Ex: GO"
                  />
                </div>
              </div>

              <div className="field-group">
                <label>Descrição do Conceito do Projeto (Slide 05)</label>
                <textarea
                  rows={4}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Texto descritivo do conceito, escopo e partido arquitetônico..."
                />
              </div>
            </div>
          </section>

          {/* CARD 2: AMBIENTES & INVESTIMENTO */}
          <section className="editor-card">
            <div className="card-header">
              <span className="card-num">02</span>
              <h2>Ambientes & Investimento (Slides 04, 11 e 13)</h2>
            </div>
            <div className="card-body">
              <div className="ambientes-list">
                {ambientes.map((amb, idx) => (
                  <div key={`amb-row-${amb.id}-${idx}`} className="ambiente-item-row">
                    <span className="amb-idx">{idx + 1}</span>
                    <input
                      type="text"
                      className="amb-name-input"
                      value={amb.nome}
                      onChange={(e) => handleUpdateAmbiente(amb.id, "nome", e.target.value)}
                      placeholder="Nome do Ambiente"
                    />
                    <div className="amb-val-wrapper">
                      <span className="moeda-prefix">R$</span>
                      <input
                        type="number"
                        className="amb-val-input"
                        value={amb.total}
                        onChange={(e) => handleUpdateAmbiente(amb.id, "total", e.target.value)}
                        placeholder="0.00"
                      />
                    </div>
                    <button
                      type="button"
                      className="btn-del-amb"
                      onClick={() => handleRemoveAmbiente(amb.id)}
                      title="Excluir Ambiente"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <button type="button" className="btn-add-amb" onClick={handleAddAmbiente}>
                + Adicionar Outro Ambiente
              </button>

              <div className="total-summary-card">
                <div className="total-col">
                  <span className="total-label">INVESTIMENTO TOTAL</span>
                  <span className="total-num">{formatarMoeda(totalCalculado)}</span>
                </div>
                <div className="parcela-col">
                  <span className="total-label">CONDIÇÃO SUGERIDA</span>
                  <span className="parcela-num">
                    {parcelas}x de {formatarMoeda(valorParcela)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* CARD 3: FORMA DE PAGAMENTO */}
          <section className="editor-card">
            <div className="card-header">
              <span className="card-num">03</span>
              <h2>Marcos de Pagamento (Slide 15)</h2>
            </div>
            <div className="card-body">
              <div className="pagamentos-grid">
                {pagamentos.map((pag, idx) => (
                  <div key={`pag-item-${idx}`} className="pag-item-row">
                    <span className="pag-step">{idx + 1}</span>
                    <input
                      type="text"
                      value={pag}
                      onChange={(e) => handleUpdatePagamento(idx, e.target.value)}
                      placeholder={`Etapa ${idx + 1}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* ── MODAL DE VISUALIZAÇÃO INTERATIVA ── */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-info">
                <h3>Visualização da Proposta Oficial Explan</h3>
                <span>
                  Slide {activeSlideIdx + 1} de {previewSlides.length}
                </span>
              </div>
              <div className="modal-header-actions">
                <button
                  type="button"
                  className="modal-btn-download"
                  onClick={() => handleExecAction("pptx")}
                >
                  📥 Baixar PPTX
                </button>
                <button
                  type="button"
                  className="modal-btn-download"
                  onClick={() => handleExecAction("pdf")}
                >
                  📄 Baixar PDF
                </button>
                <button
                  type="button"
                  className="modal-btn-close"
                  onClick={() => setIsModalOpen(false)}
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="modal-body-slide">
              {previewSlides.length > 0 && (
                <div className="slide-viewer-box">
                  <img
                    src={previewSlides[activeSlideIdx]}
                    alt={`Slide ${activeSlideIdx + 1}`}
                    className="active-slide-img"
                  />

                  {/* Botões de navegação lateral */}
                  {activeSlideIdx > 0 && (
                    <button
                      type="button"
                      className="nav-arrow nav-prev"
                      onClick={() => setActiveSlideIdx((prev) => prev - 1)}
                    >
                      ‹
                    </button>
                  )}
                  {activeSlideIdx < previewSlides.length - 1 && (
                    <button
                      type="button"
                      className="nav-arrow nav-next"
                      onClick={() => setActiveSlideIdx((prev) => prev + 1)}
                    >
                      ›
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Miniaturas inferiores */}
            <div className="modal-thumbnails">
              {previewSlides.map((thumbUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`thumb-btn ${idx === activeSlideIdx ? "active" : ""}`}
                  onClick={() => setActiveSlideIdx(idx)}
                >
                  <img src={thumbUrl} alt={`Thumb ${idx + 1}`} />
                  <span className="thumb-num">{idx + 1}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── ESTILOS CSS DESIGN SYSTEM ── */}
      <style jsx>{`
        .apresentacao-root {
          min-height: 100vh;
          background: #1e1f16;
          color: #ebe6dd;
          padding-top: 72px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }

        /* TOOLBAR */
        .top-toolbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 64px;
          background: #2e2f21;
          border-bottom: 1px solid rgba(235, 230, 221, 0.15);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          z-index: 100;
        }
        .toolbar-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .nav-back-link {
          color: rgba(235, 230, 221, 0.8);
          font-size: 13px;
          font-weight: 500;
          text-decoration: none;
          transition: color 0.2s;
        }
        .nav-back-link:hover {
          color: #ffffff;
        }
        .divider-vert {
          width: 1px;
          height: 24px;
          background: rgba(235, 230, 221, 0.2);
        }
        .toolbar-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .brand-logo {
          font-weight: 800;
          letter-spacing: 0.18em;
          color: #ffffff;
          font-size: 18px;
        }
        .brand-badge {
          font-size: 10px;
          font-weight: 700;
          background: #6b8e5e;
          color: #ffffff;
          padding: 2px 8px;
          border-radius: 4px;
          letter-spacing: 0.08em;
        }
        .total-indicator {
          font-size: 14px;
          color: rgba(235, 230, 221, 0.9);
        }
        .total-indicator strong {
          color: #e5b984;
          font-size: 16px;
          margin-left: 6px;
        }
        .toolbar-right {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .btn-action {
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border: none;
          transition: all 0.2s;
        }
        .btn-action:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .btn-preview {
          background: #6b8e5e;
          color: #ffffff;
        }
        .btn-preview:hover:not(:disabled) {
          background: #55724b;
        }
        .btn-pptx {
          background: #9f7a55;
          color: #ffffff;
        }
        .btn-pptx:hover:not(:disabled) {
          background: #846443;
        }
        .btn-pdf {
          background: rgba(235, 230, 221, 0.15);
          color: #ebe6dd;
          border: 1px solid rgba(235, 230, 221, 0.25);
        }
        .btn-pdf:hover:not(:disabled) {
          background: rgba(235, 230, 221, 0.25);
        }

        /* STATUS BANNER */
        .status-banner {
          background: #41422f;
          border-bottom: 1px solid #6b8e5e;
          padding: 10px 24px;
          font-size: 13px;
          color: #e5b984;
          text-align: center;
          font-weight: 600;
        }

        /* FORM MAIN */
        .form-main-container {
          max-width: 1080px;
          margin: 32px auto;
          padding: 0 20px 80px;
        }
        .form-intro h1 {
          font-size: 26px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 8px;
        }
        .form-intro p {
          font-size: 14px;
          color: rgba(235, 230, 221, 0.7);
          line-height: 1.5;
          margin-bottom: 32px;
        }
        .cards-grid {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .editor-card {
          background: #2e2f21;
          border: 1px solid rgba(235, 230, 221, 0.12);
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
        }
        .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 24px;
          background: rgba(0, 0, 0, 0.15);
          border-bottom: 1px solid rgba(235, 230, 221, 0.08);
        }
        .card-num {
          background: #6b8e5e;
          color: #ffffff;
          font-size: 11px;
          font-weight: 800;
          padding: 3px 8px;
          border-radius: 4px;
        }
        .card-header h2 {
          font-size: 16px;
          font-weight: 600;
          color: #ffffff;
        }
        .card-body {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .field-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .field-group label {
          font-size: 12px;
          font-weight: 600;
          color: rgba(235, 230, 221, 0.8);
        }
        .field-group input,
        .field-group textarea {
          background: #1e1f16;
          border: 1px solid rgba(235, 230, 221, 0.2);
          border-radius: 6px;
          padding: 10px 14px;
          color: #ffffff;
          font-size: 13px;
          font-family: inherit;
        }
        .field-group input:focus,
        .field-group textarea:focus {
          outline: none;
          border-color: #6b8e5e;
        }

        /* AMBIENTES LIST */
        .ambientes-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .ambiente-item-row {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #1e1f16;
          padding: 8px 12px;
          border-radius: 6px;
          border: 1px solid rgba(235, 230, 221, 0.1);
        }
        .amb-idx {
          font-size: 12px;
          font-weight: 700;
          color: #6b8e5e;
          width: 20px;
        }
        .amb-name-input {
          flex: 1;
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 13px;
          font-weight: 600;
        }
        .amb-val-wrapper {
          display: flex;
          align-items: center;
          gap: 4px;
          background: rgba(235, 230, 221, 0.06);
          padding: 4px 8px;
          border-radius: 4px;
        }
        .moeda-prefix {
          font-size: 12px;
          color: #9f7a55;
          font-weight: 700;
        }
        .amb-val-input {
          width: 110px;
          background: transparent;
          border: none;
          color: #e5b984;
          font-size: 14px;
          font-weight: 700;
          text-align: right;
        }
        .btn-del-amb {
          background: transparent;
          border: none;
          color: rgba(235, 230, 221, 0.4);
          cursor: pointer;
          font-size: 14px;
          padding: 4px 8px;
        }
        .btn-del-amb:hover {
          color: #ff7777;
        }
        .btn-add-amb {
          align-self: flex-start;
          background: rgba(235, 230, 221, 0.08);
          border: 1px dashed rgba(235, 230, 221, 0.25);
          color: #ebe6dd;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .btn-add-amb:hover {
          background: rgba(235, 230, 221, 0.15);
        }

        /* TOTAL SUMMARY */
        .total-summary-card {
          display: flex;
          justify-content: space-between;
          background: #41422f;
          padding: 16px 20px;
          border-radius: 8px;
          margin-top: 12px;
          border: 1px solid rgba(235, 230, 221, 0.2);
        }
        .total-label {
          font-size: 10px;
          letter-spacing: 0.1em;
          color: rgba(235, 230, 221, 0.7);
          font-weight: 700;
          display: block;
          margin-bottom: 4px;
        }
        .total-num {
          font-size: 22px;
          font-weight: 800;
          color: #e5b984;
        }
        .parcela-num {
          font-size: 16px;
          font-weight: 700;
          color: #a3c997;
        }

        /* PAGAMENTOS */
        .pagamentos-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .pag-item-row {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #1e1f16;
          padding: 8px 12px;
          border-radius: 6px;
          border: 1px solid rgba(235, 230, 221, 0.1);
        }
        .pag-step {
          background: #6b8e5e;
          color: #ffffff;
          font-size: 11px;
          font-weight: 800;
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }
        .pag-item-row input {
          flex: 1;
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 12px;
          font-weight: 500;
        }

        /* MODAL */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(10px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        .modal-content {
          background: #2e2f21;
          border: 1px solid rgba(235, 230, 221, 0.2);
          border-radius: 12px;
          width: 100%;
          max-width: 1200px;
          max-height: 94vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
        }
        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          background: rgba(0, 0, 0, 0.2);
          border-bottom: 1px solid rgba(235, 230, 221, 0.1);
        }
        .modal-title-info h3 {
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
        }
        .modal-title-info span {
          font-size: 12px;
          color: rgba(235, 230, 221, 0.6);
        }
        .modal-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .modal-btn-download {
          background: rgba(235, 230, 221, 0.12);
          border: 1px solid rgba(235, 230, 221, 0.2);
          color: #ffffff;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .modal-btn-close {
          background: transparent;
          border: none;
          color: rgba(235, 230, 221, 0.7);
          font-size: 18px;
          cursor: pointer;
          padding: 4px 8px;
        }
        .modal-body-slide {
          padding: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #14150e;
          flex: 1;
        }
        .slide-viewer-box {
          position: relative;
          max-width: 960px;
          width: 100%;
          aspect-ratio: 16 / 9;
          background: #000;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
        }
        .active-slide-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .nav-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(0, 0, 0, 0.6);
          color: #ffffff;
          border: none;
          font-size: 32px;
          width: 44px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.2s;
        }
        .nav-arrow:hover {
          background: rgba(0, 0, 0, 0.9);
        }
        .nav-prev {
          left: 0;
          border-radius: 0 8px 8px 0;
        }
        .nav-next {
          right: 0;
          border-radius: 8px 0 0 8px;
        }
        .modal-thumbnails {
          display: flex;
          gap: 8px;
          padding: 14px 20px;
          overflow-x: auto;
          background: #232419;
          border-top: 1px solid rgba(235, 230, 221, 0.1);
        }
        .thumb-btn {
          position: relative;
          flex-shrink: 0;
          width: 84px;
          aspect-ratio: 16 / 9;
          border-radius: 4px;
          overflow: hidden;
          border: 2px solid transparent;
          cursor: pointer;
          background: #000;
          padding: 0;
        }
        .thumb-btn.active {
          border-color: #6b8e5e;
        }
        .thumb-btn img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .thumb-num {
          position: absolute;
          bottom: 2px;
          right: 4px;
          font-size: 9px;
          font-weight: 800;
          background: rgba(0, 0, 0, 0.7);
          color: #fff;
          padding: 1px 4px;
          border-radius: 2px;
        }
      `}</style>
    </div>
  );
}
