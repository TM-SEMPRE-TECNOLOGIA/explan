"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

export default function ConfiguracoesContent() {
  const [empresa, setEmpresa] = useState({
    nome: "Minha Marcenaria & Design",
    cnpj: "00.000.000/0001-00",
    telefone: "(11) 99999-9999",
    email: "contato@marcenaria.com.br",
    cidade: "São Paulo",
    uf: "SP",
    logoUrl: "",
    corPrimaria: "#41422F",
    corSecundaria: "#6B8E5E",
    termoGarantia: "Garantia de 5 anos para defeitos de fabricação e 1 ano para ferragens móveis.",
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const local = localStorage.getItem("saas_empresa_config");
    if (local) {
      try {
        setEmpresa(JSON.parse(local));
      } catch (e) {}
    }
  }, []);

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("saas_empresa_config", JSON.stringify(empresa));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setEmpresa((prev) => ({ ...prev, logoUrl: event.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="config-container">
      {/* Topbar */}
      <header className="config-header">
        <div className="header-left">
          <Link href="/painel" className="btn-back">
            ← Voltar ao Painel
          </Link>
          <h2>Personalização da Sua Marca (White-Label)</h2>
        </div>
        <Link href="/planos" className="badge-plan">
          Plano Atual: <strong>Completo (R$ 89,90/mês)</strong>
        </Link>
      </header>

      <main className="config-main">
        <form onSubmit={handleSalvar} className="config-form">
          {/* Card Identidade Visual */}
          <div className="config-card">
            <div className="card-title">
              <span className="step-num">1</span>
              <h3>Identidade Visual & Logotipo</h3>
            </div>
            <p className="card-desc">
              Seu logotipo e cores serão aplicados automaticamente nos 17 slides de apresentação, orçamentos e contratos.
            </p>

            <div className="logo-section">
              <div className="logo-preview-box">
                {empresa.logoUrl ? (
                  <img src={empresa.logoUrl} alt="Logo da Empresa" className="logo-img" />
                ) : (
                  <div className="logo-placeholder">
                    <span>Sua Logo Aqui</span>
                  </div>
                )}
              </div>
              <div className="logo-upload-info">
                <label className="btn-upload">
                  <span>📁 Escolher Arquivo do Logo (PNG ou SVG)</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: "none" }} />
                </label>
                <small>Recomendado: fundo transparente, resolução mínima 500x200px.</small>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Cor Primária (Títulos, Capa e Destaques)</label>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    value={empresa.corPrimaria}
                    onChange={(e) => setEmpresa({ ...empresa, corPrimaria: e.target.value })}
                  />
                  <input
                    type="text"
                    value={empresa.corPrimaria}
                    onChange={(e) => setEmpresa({ ...empresa, corPrimaria: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Cor Secundária (Botões e Tags)</label>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    value={empresa.corSecundaria}
                    onChange={(e) => setEmpresa({ ...empresa, corSecundaria: e.target.value })}
                  />
                  <input
                    type="text"
                    value={empresa.corSecundaria}
                    onChange={(e) => setEmpresa({ ...empresa, corSecundaria: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card Dados da Empresa */}
          <div className="config-card">
            <div className="card-title">
              <span className="step-num">2</span>
              <h3>Dados da Empresa / Marceneiro</h3>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Nome Comercial da Marcenaria / Estúdio</label>
                <input
                  type="text"
                  value={empresa.nome}
                  onChange={(e) => setEmpresa({ ...empresa, nome: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>CNPJ ou CPF</label>
                <input
                  type="text"
                  value={empresa.cnpj}
                  onChange={(e) => setEmpresa({ ...empresa, cnpj: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Telefone / WhatsApp Comercial</label>
                <input
                  type="text"
                  value={empresa.telefone}
                  onChange={(e) => setEmpresa({ ...empresa, telefone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>E-mail de Contato</label>
                <input
                  type="email"
                  value={empresa.email}
                  onChange={(e) => setEmpresa({ ...empresa, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Cidade</label>
                <input
                  type="text"
                  value={empresa.cidade}
                  onChange={(e) => setEmpresa({ ...empresa, cidade: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Estado (UF)</label>
                <input
                  type="text"
                  value={empresa.uf}
                  maxLength={2}
                  onChange={(e) => setEmpresa({ ...empresa, uf: e.target.value.toUpperCase() })}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: 16 }}>
              <label>Termo Padrão de Garantia e Condições</label>
              <textarea
                rows={3}
                value={empresa.termoGarantia}
                onChange={(e) => setEmpresa({ ...empresa, termoGarantia: e.target.value })}
              />
            </div>
          </div>

          <div className="form-actions">
            {saved && <span className="save-feedback">✅ Configurações salvas com sucesso!</span>}
            <button type="submit" className="btn-save">
              Salvar Alterações de Marca
            </button>
          </div>
        </form>
      </main>

      <style jsx>{`
        .config-container {
          min-height: 100vh;
          background: var(--cream);
          font-family: 'Archivo', sans-serif;
          padding-bottom: 60px;
        }

        .config-header {
          background: var(--white);
          border-bottom: 1px solid var(--border);
          padding: 18px 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .btn-back {
          color: var(--text-muted);
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
        }

        .btn-back:hover {
          color: var(--olive);
        }

        .config-header h2 {
          font-size: 20px;
          font-weight: 700;
          color: var(--text);
        }

        .badge-plan {
          background: #eff6ed;
          border: 1px solid var(--green);
          color: var(--green-dark);
          padding: 6px 14px;
          border-radius: 50px;
          font-size: 12px;
          text-decoration: none;
        }

        .config-main {
          max-width: 860px;
          margin: 40px auto;
          padding: 0 20px;
        }

        .config-form {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .config-card {
          background: var(--white);
          border-radius: 14px;
          border: 1px solid var(--border);
          padding: 28px;
          box-shadow: 0 4px 16px rgba(0,0,0,0.03);
        }

        .card-title {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .step-num {
          background: var(--olive);
          color: var(--cream);
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
        }

        .card-title h3 {
          font-size: 18px;
          font-weight: 700;
          color: var(--text);
        }

        .card-desc {
          font-size: 13px;
          color: var(--text-muted);
          margin-bottom: 24px;
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 24px;
          padding: 20px;
          background: var(--cream-alt);
          border-radius: 10px;
          border: 1px dashed var(--border);
        }

        .logo-preview-box {
          width: 140px;
          height: 70px;
          background: var(--white);
          border: 1px solid var(--border);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 8px;
        }

        .logo-img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .logo-placeholder {
          font-size: 11px;
          color: var(--text-muted);
          font-weight: 600;
          text-align: center;
        }

        .logo-upload-info {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .btn-upload {
          display: inline-block;
          background: var(--white);
          border: 1px solid var(--border);
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          color: var(--text);
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-upload:hover {
          border-color: var(--olive);
          background: var(--cream-alt);
        }

        .logo-upload-info small {
          font-size: 11px;
          color: var(--text-muted);
        }

        .form-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .form-group label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 6px;
        }

        .form-group input, .form-group textarea {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid var(--border);
          border-radius: 8px;
          font-family: 'Archivo', sans-serif;
          font-size: 13px;
          color: var(--text);
          background: var(--white);
          outline: none;
        }

        .form-group input:focus, .form-group textarea:focus {
          border-color: var(--green);
        }

        .color-input-wrapper {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .color-input-wrapper input[type="color"] {
          width: 44px;
          height: 38px;
          padding: 2px;
          border-radius: 6px;
          cursor: pointer;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 16px;
        }

        .save-feedback {
          font-size: 13px;
          color: var(--green-dark);
          font-weight: 600;
        }

        .btn-save {
          padding: 14px 28px;
          background: var(--olive);
          color: var(--cream);
          border: none;
          border-radius: 50px;
          font-family: 'Archivo', sans-serif;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.2s;
        }

        .btn-save:hover {
          background: var(--green);
        }

        @media (max-width: 650px) {
          .form-grid-2 {
            grid-template-columns: 1fr;
          }
          .logo-section {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
