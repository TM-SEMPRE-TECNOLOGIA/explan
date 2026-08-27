"use client";

import React, { useState } from "react";
import Link from "next/link";

interface Plan {
  id: string;
  name: string;
  badge?: string;
  popular?: boolean;
  price: {
    monthly: number;
    annual: number;
  };
  description: string;
  features: string[];
  cta: string;
}

const PLANS: Plan[] = [
  {
    id: "basic",
    name: "Plano Básico",
    price: { monthly: 39.90, annual: 32.90 },
    description: "Ideal para marceneiros autônomos iniciando na digitalização dos orçamentos.",
    features: [
      "Até 5 propostas ativas por mês",
      "Orçador rápido de ambientes",
      "Cálculo automático de ferragens e chapas",
      "Exportação de orçamento em PDF simples",
      "Suporte via e-mail",
    ],
    cta: "Começar com Básico",
  },
  {
    id: "medium",
    name: "Plano Médio",
    price: { monthly: 59.90, annual: 49.90 },
    description: "Para marcenarias e designers com fluxo contínuo de projetos.",
    features: [
      "Até 20 propostas ativas por mês",
      "Orçador completo de ambientes",
      "Geração de Contrato Automático",
      "Exportação PDF sem marca d'água do sistema",
      "Gestão básica de clientes e histórico",
      "Simulador de formas de pagamento (PIX / Parcelado)",
      "Suporte prioritário por WhatsApp",
    ],
    cta: "Escolher Plano Médio",
  },
  {
    id: "pro",
    name: "Plano Completo",
    badge: "MAIS ESCOLHIDO ⭐",
    popular: true,
    price: { monthly: 89.90, annual: 74.90 },
    description: "Tudo liberado. Apresentação dinâmica de alto impacto para fechar projetos de alto valor.",
    features: [
      "Propostas e orçamentos ILIMITADOS",
      "17 Slides Vetoriais de Apresentação Comercial",
      "White-Label Total (Seu Logotipo, Cores e Dados)",
      "Link Interativo online para o cliente final",
      "Exportação em PDF HD e PPTX editável",
      "Geração de Contratos Jurídicos com parcelamento",
      "Catálogo de ferragens (Blum, Häfele, FGV)",
      "Upload de fotos e perspectivas 3D dos ambientes",
      "Suporte VIP dedicado e onboarding",
    ],
    cta: "Quero o Plano Completo",
  },
];

export default function PlanosContent() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  return (
    <div className="pricing-wrapper">
      {/* Header */}
      <header className="pricing-header">
        <div className="header-badge">PLANOS & ASSINATURA</div>
        <h1 className="header-title">Transforme Seus Orçamentos em Apresentações que Fecham Vendas</h1>
        <p className="header-subtitle">
          Escolha o plano ideal para a sua marcenaria ou escritório. Cancele a qualquer momento sem taxas ocultas.
        </p>

        {/* Toggle Mensal / Anual */}
        <div className="billing-toggle-container">
          <button
            type="button"
            className={`toggle-btn ${billingCycle === "monthly" ? "active" : ""}`}
            onClick={() => setBillingCycle("monthly")}
          >
            Mensal
          </button>
          <button
            type="button"
            className={`toggle-btn ${billingCycle === "annual" ? "active" : ""}`}
            onClick={() => setBillingCycle("annual")}
          >
            Anual <span className="discount-tag">Economize 20%</span>
          </button>
        </div>
      </header>

      {/* Grid de Planos */}
      <div className="pricing-grid">
        {PLANS.map((plan) => {
          const price = billingCycle === "monthly" ? plan.price.monthly : plan.price.annual;
          const isFeatured = plan.popular;

          return (
            <div
              key={plan.id}
              className={`pricing-card ${isFeatured ? "featured" : ""}`}
            >
              {isFeatured && (
                <div className="card-popular-badge">
                  {plan.badge}
                </div>
              )}

              <div className="card-header">
                <h3 className="plan-name">{plan.name}</h3>
                <p className="plan-desc">{plan.description}</p>
                <div className="plan-price-container">
                  <span className="currency">R$</span>
                  <span className="price-val">{price.toFixed(2).replace(".", ",")}</span>
                  <span className="period">/mês</span>
                </div>
                {billingCycle === "annual" && (
                  <div className="annual-note">Faturado anualmente (R$ {(price * 12).toFixed(2).replace(".", ",")}/ano)</div>
                )}
              </div>

              <div className="card-divider" />

              <div className="card-body">
                <div className="features-title">O que está incluído:</div>
                <ul className="features-list">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="feature-item">
                      <svg
                        className="check-icon"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card-footer">
                <button
                  type="button"
                  className={`btn-select-plan ${isFeatured ? "btn-featured" : ""}`}
                  onClick={() => setSelectedPlan(plan)}
                >
                  {plan.cta}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* FAQ ou Garantia */}
      <div className="guarantee-box">
        <div className="guarantee-icon">🛡️</div>
        <div className="guarantee-info">
          <h4>Garantia Incondicional de 7 Dias</h4>
          <p>Experimente qualquer plano sem riscos. Se não acelerar suas vendas e orçamentos, devolvemos 100% do seu dinheiro.</p>
        </div>
      </div>

      {/* Modal de Simulação de Checkout */}
      {selectedPlan && (
        <div className="modal-backdrop" onClick={() => setSelectedPlan(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Checkout — {selectedPlan.name}</h3>
              <button className="btn-close" onClick={() => setSelectedPlan(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="modal-summary">
                <div>
                  <strong>Valor da Assinatura:</strong>
                  <div className="modal-price">
                    R$ {(billingCycle === "monthly" ? selectedPlan.price.monthly : selectedPlan.price.annual).toFixed(2).replace(".", ",")}
                    <span> /mês ({billingCycle === "monthly" ? "Mensal" : "Anual"})</span>
                  </div>
                </div>
                <span className="badge-preview">Modo Visual / Demonstração</span>
              </div>

              <div className="form-mock">
                <div className="form-group">
                  <label>Nome da sua Marcenaria / Estúdio</label>
                  <input type="text" placeholder="Ex: Marcenaria Arte & Madeira" />
                </div>
                <div className="form-group">
                  <label>E-mail do Administrador</label>
                  <input type="email" placeholder="contato@suamarcenaria.com.br" />
                </div>
                <div className="payment-options">
                  <label>Forma de Pagamento Recorrente:</label>
                  <div className="payment-grid">
                    <div className="pay-card active">⚡ PIX Recorrente</div>
                    <div className="pay-card">💳 Cartão de Crédito</div>
                    <div className="pay-card">📄 Boleto Mensal</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedPlan(null)}>Voltar aos Planos</button>
              <Link href="/painel" className="btn-confirm">
                Continuar para o Painel →
              </Link>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .pricing-wrapper {
          min-height: 100vh;
          background: linear-gradient(180deg, #F5F2ED 0%, #EBE6DD 100%);
          padding: 60px 20px 80px 20px;
          font-family: 'Archivo', sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .pricing-header {
          text-align: center;
          max-width: 800px;
          margin-bottom: 50px;
        }

        .header-badge {
          display: inline-block;
          background: rgba(65, 66, 47, 0.08);
          color: var(--olive);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          padding: 6px 14px;
          border-radius: 50px;
          margin-bottom: 16px;
        }

        .header-title {
          font-size: 36px;
          font-weight: 700;
          color: var(--text);
          line-height: 1.25;
          margin-bottom: 16px;
        }

        .header-subtitle {
          font-size: 16px;
          color: var(--text-body);
          line-height: 1.5;
        }

        .billing-toggle-container {
          margin-top: 32px;
          display: inline-flex;
          background: var(--white);
          padding: 4px;
          border-radius: 50px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
          border: 1px solid var(--border);
        }

        .toggle-btn {
          padding: 10px 24px;
          border: none;
          background: transparent;
          font-family: 'Archivo', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: var(--text-muted);
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .toggle-btn.active {
          background: var(--olive);
          color: var(--cream);
          box-shadow: 0 2px 8px rgba(65, 66, 47, 0.2);
        }

        .discount-tag {
          background: var(--green);
          color: #fff;
          font-size: 10px;
          padding: 2px 8px;
          border-radius: 12px;
        }

        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
          max-width: 1140px;
          width: 100%;
          align-items: stretch;
        }

        .pricing-card {
          background: var(--white);
          border-radius: 16px;
          border: 1px solid var(--border);
          box-shadow: 0 4px 20px rgba(0,0,0,0.04);
          padding: 36px 28px;
          display: flex;
          flex-direction: column;
          position: relative;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .pricing-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 30px rgba(0,0,0,0.08);
        }

        .pricing-card.featured {
          border: 2px solid var(--green);
          background: #FFFFFF;
          box-shadow: 0 12px 36px rgba(107, 142, 94, 0.18);
          transform: scale(1.03);
          z-index: 2;
        }

        .pricing-card.featured:hover {
          transform: scale(1.04) translateY(-4px);
        }

        .card-popular-badge {
          position: absolute;
          top: -14px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--green);
          color: #fff;
          font-size: 11px;
          font-weight: 800;
          padding: 5px 16px;
          border-radius: 50px;
          letter-spacing: 0.05em;
          box-shadow: 0 4px 10px rgba(107, 142, 94, 0.4);
        }

        .plan-name {
          font-size: 22px;
          font-weight: 700;
          color: var(--text);
          margin-bottom: 8px;
        }

        .plan-desc {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.4;
          min-height: 38px;
          margin-bottom: 20px;
        }

        .plan-price-container {
          display: flex;
          align-items: baseline;
          gap: 4px;
        }

        .currency {
          font-size: 20px;
          font-weight: 600;
          color: var(--text);
        }

        .price-val {
          font-size: 44px;
          font-weight: 800;
          color: var(--text);
          letter-spacing: -0.02em;
        }

        .period {
          font-size: 14px;
          color: var(--text-muted);
          font-weight: 500;
        }

        .annual-note {
          font-size: 11px;
          color: var(--green-dark);
          font-weight: 600;
          margin-top: 4px;
        }

        .card-divider {
          height: 1px;
          background: var(--border);
          margin: 24px 0;
        }

        .card-body {
          flex: 1;
        }

        .features-title {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 16px;
        }

        .features-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .feature-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          font-size: 13px;
          color: var(--text-body);
          line-height: 1.4;
        }

        .check-icon {
          color: var(--green);
          flex-shrink: 0;
          margin-top: 2px;
        }

        .card-footer {
          margin-top: 32px;
        }

        .btn-select-plan {
          width: 100%;
          padding: 14px 20px;
          border-radius: 50px;
          border: 1px solid var(--border);
          background: var(--cream-alt);
          color: var(--text);
          font-family: 'Archivo', sans-serif;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-select-plan:hover {
          background: var(--border);
        }

        .btn-featured {
          background: var(--olive);
          color: var(--cream);
          border: none;
          box-shadow: 0 4px 14px rgba(65, 66, 47, 0.25);
        }

        .btn-featured:hover {
          background: var(--green);
          color: #fff;
        }

        .guarantee-box {
          margin-top: 50px;
          background: var(--white);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 20px 28px;
          display: flex;
          align-items: center;
          gap: 20px;
          max-width: 680px;
        }

        .guarantee-icon {
          font-size: 32px;
        }

        .guarantee-info h4 {
          font-size: 15px;
          font-weight: 700;
          color: var(--text);
          margin-bottom: 4px;
        }

        .guarantee-info p {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.4;
        }

        /* Modal Checkout Preview */
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.6);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }

        .modal-card {
          background: var(--white);
          border-radius: 16px;
          max-width: 500px;
          width: 100%;
          padding: 28px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.2);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .modal-header h3 {
          font-size: 18px;
          font-weight: 700;
          color: var(--text);
        }

        .btn-close {
          background: none;
          border: none;
          font-size: 18px;
          color: var(--text-muted);
          cursor: pointer;
        }

        .modal-summary {
          background: var(--cream-alt);
          padding: 16px;
          border-radius: 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .modal-price {
          font-size: 20px;
          font-weight: 800;
          color: var(--green);
        }

        .modal-price span {
          font-size: 12px;
          color: var(--text-muted);
          font-weight: 400;
        }

        .badge-preview {
          background: var(--olive);
          color: var(--cream);
          font-size: 10px;
          padding: 4px 8px;
          border-radius: 6px;
          font-weight: 600;
        }

        .form-mock {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .form-group label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          margin-bottom: 6px;
        }

        .form-group input {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-family: 'Archivo', sans-serif;
          font-size: 13px;
        }

        .payment-options label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .payment-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
        }

        .pay-card {
          padding: 10px 6px;
          background: var(--cream-alt);
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 11px;
          font-weight: 600;
          text-align: center;
          cursor: pointer;
        }

        .pay-card.active {
          border-color: var(--green);
          background: #f0f7ee;
          color: var(--green-dark);
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 24px;
        }

        .btn-secondary {
          padding: 10px 18px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 50px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .btn-confirm {
          padding: 10px 20px;
          background: var(--olive);
          color: var(--cream);
          border-radius: 50px;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
        }

        @media (max-width: 900px) {
          .pricing-grid {
            grid-template-columns: 1fr;
          }
          .pricing-card.featured {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
}
