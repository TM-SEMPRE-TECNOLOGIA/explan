import { Metadata } from "next";
import PlanosContent from "./PlanosContent";

export const metadata: Metadata = {
  title: "Planos & Assinatura | Sistema de Orçamento Express",
  description: "Escolha o melhor plano para sua marcenaria ou estúdio de arquitetura",
};

export default function PlanosPage() {
  return <PlanosContent />;
}
