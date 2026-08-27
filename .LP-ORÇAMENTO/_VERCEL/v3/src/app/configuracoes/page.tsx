import { Metadata } from "next";
import ConfiguracoesContent from "./ConfiguracoesContent";

export const metadata: Metadata = {
  title: "Personalização White-Label | Sistema de Orçamento Express",
  description: "Configure a identidade visual, logo e cores da sua marcenaria ou estúdio",
};

export default function ConfiguracoesPage() {
  return <ConfiguracoesContent />;
}
