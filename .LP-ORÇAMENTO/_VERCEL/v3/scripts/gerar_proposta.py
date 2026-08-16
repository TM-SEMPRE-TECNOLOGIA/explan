"""
Gerador de Propostas Explan
Manipula o template PPTX via python-pptx e exporta via PowerPoint COM (PDF/PNG).
"""
import os
import sys
import json
import re
import shutil
import tempfile
from datetime import datetime

# Windows encoding fix
sys.stdout.reconfigure(encoding='utf-8')

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.shapes import MSO_SHAPE_TYPE

def formatar_moeda(val):
    if isinstance(val, (int, float)):
        return f"R$ {val:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    if isinstance(val, str):
        if val.startswith("R$"):
            return val
        try:
            num = float(val.replace("R$", "").replace(".", "").replace(",", ".").strip())
            return formatar_moeda(num)
        except:
            return val
    return "R$ 0,00"

def set_shape_text_preserving_format(shape, new_text):
    """Substitui o texto de uma shape preservando a formatação do primeiro run."""
    if not shape.has_text_frame:
        return
    tf = shape.text_frame
    if not tf.paragraphs:
        p = tf.add_paragraph()
        r = p.add_run()
        r.text = str(new_text)
        return

    # Pegar estilo do primeiro run disponível
    first_run = None
    for p in tf.paragraphs:
        for r in p.runs:
            first_run = r
            break
        if first_run:
            break

    font_name = first_run.font.name if first_run else "Archivo"
    font_size = first_run.font.size if first_run else Pt(16)
    font_bold = first_run.font.bold if first_run else None
    font_italic = first_run.font.italic if first_run else None
    font_color_rgb = None
    try:
        if first_run and first_run.font.color and first_run.font.color.rgb:
            font_color_rgb = first_run.font.color.rgb
    except:
        pass

    # Limpar texto e adicionar o novo
    tf.text = ""
    p = tf.paragraphs[0]
    r = p.add_run()
    r.text = str(new_text)
    r.font.name = font_name
    r.font.size = font_size
    r.font.bold = font_bold
    r.font.italic = font_italic
    if font_color_rgb:
        r.font.color.rgb = font_color_rgb

def process_presentation(data, template_path, output_pptx_path):
    prs = Presentation(template_path)
    
    data_proposta = data.get("data", datetime.now().strftime("%B / %Y")).upper()
    mes_ano = data.get("mes_ano", datetime.now().strftime("%B / %Y")).upper()
    cidade = data.get("cidade", "GOIÂNIA")
    uf = data.get("uf", "GO")
    prazo = data.get("prazo", "65")
    descricao = data.get("descricao", "")
    ambientes = data.get("ambientes", [])
    total_orcamento = data.get("total", 0)
    if not total_orcamento and ambientes:
        total_orcamento = sum(float(a.get("total", 0) or 0) for a in ambientes)

    # 1. SLIDE 01: CAPA
    if len(prs.slides) >= 1:
        s1 = prs.slides[0]
        for shape in s1.shapes:
            if shape.name == "TextBox 32":
                set_shape_text_preserving_format(shape, mes_ano)

    # 2. SLIDE 04: AMBIENTES CONTEMPLADOS
    if len(prs.slides) >= 4:
        s4 = prs.slides[3]
        for shape in s4.shapes:
            if shape.name == "TextBox 43":
                if ambientes:
                    lines = ["Ambientes contemplados:\n"]
                    for amb in ambientes:
                        lines.append(f"• {amb.get('nome', 'Ambiente')};")
                    set_shape_text_preserving_format(shape, "\n".join(lines))

    # 3. SLIDE 05: DESCRIÇÃO DO PROJETO
    if len(prs.slides) >= 5 and descricao:
        s5 = prs.slides[4]
        for shape in s5.shapes:
            if shape.name == "TextBox 6":
                set_shape_text_preserving_format(shape, descricao)

    # 4. SLIDE 09: CRONOGRAMA
    if len(prs.slides) >= 9:
        s9 = prs.slides[8]
        for shape in s9.shapes:
            if shape.name == "TextBox 89":
                set_shape_text_preserving_format(shape, f"até {prazo} dias úteis")

    # 5. SLIDE 11: INVESTIMENTO 1
    if len(prs.slides) >= 11:
        s11 = prs.slides[10]
        amb_slots = [
            ("TextBox 20", "TextBox 24"), # Amb 1
            ("TextBox 31", "TextBox 35"), # Amb 2
            ("TextBox 78", "TextBox 45"), # Amb 3
            ("TextBox 52", "TextBox 56"), # Amb 4
            ("TextBox 63", "TextBox 67"), # Amb 5
        ]
        
        # Mapear shapes por nome
        shapes_map = {shape.name: shape for shape in s11.shapes}
        
        for i, (name_key, val_key) in enumerate(amb_slots):
            if i < len(ambientes):
                amb = ambientes[i]
                if name_key in shapes_map:
                    set_shape_text_preserving_format(shapes_map[name_key], amb.get("nome", ""))
                if val_key in shapes_map:
                    set_shape_text_preserving_format(shapes_map[val_key], formatar_moeda(amb.get("total", 0)))
            else:
                # Se não houver ambiente para esse slot, limpar
                if name_key in shapes_map:
                    set_shape_text_preserving_format(shapes_map[name_key], "")
                if val_key in shapes_map:
                    set_shape_text_preserving_format(shapes_map[val_key], "")

        if "TextBox 77" in shapes_map:
            set_shape_text_preserving_format(shapes_map["TextBox 77"], formatar_moeda(total_orcamento))

    # 6. SLIDE 12: LINHA PREMIUM (PARCELAMENTO)
    if len(prs.slides) >= 12:
        s12 = prs.slides[11]
        for shape in s12.shapes:
            if shape.name == "TextBox 64":
                parcelas = data.get("parcelas", 6)
                valor_parcela = total_orcamento / parcelas if parcelas else total_orcamento
                set_shape_text_preserving_format(shape, f"Parcelamento: até {parcelas}x de {formatar_moeda(valor_parcela)}")

    # 7. SLIDE 13: INVESTIMENTO 2 (se houver mais de 5 ambientes)
    if len(prs.slides) >= 13:
        s13 = prs.slides[12]
        shapes_map13 = {shape.name: shape for shape in s13.shapes}
        amb_slots13 = [
            ("TextBox 20", "TextBox 24"),
            ("TextBox 31", "TextBox 35"),
            ("TextBox 78", "TextBox 45"),
            ("TextBox 52", "TextBox 56"),
            ("TextBox 63", "TextBox 67"),
        ]
        
        offset = 5 if len(ambientes) > 5 else 0
        for i, (name_key, val_key) in enumerate(amb_slots13):
            idx = i + offset
            if idx < len(ambientes):
                amb = ambientes[idx]
                if name_key in shapes_map13:
                    set_shape_text_preserving_format(shapes_map13[name_key], amb.get("nome", ""))
                if val_key in shapes_map13:
                    set_shape_text_preserving_format(shapes_map13[val_key], formatar_moeda(amb.get("total", 0)))
            else:
                if name_key in shapes_map13:
                    set_shape_text_preserving_format(shapes_map13[name_key], "")
                if val_key in shapes_map13:
                    set_shape_text_preserving_format(shapes_map13[val_key], "")
                    
        if "TextBox 77" in shapes_map13:
            set_shape_text_preserving_format(shapes_map13["TextBox 77"], formatar_moeda(total_orcamento))

    # 8. SLIDE 14: LINHA MASTER (PARCELAMENTO)
    if len(prs.slides) >= 14:
        s14 = prs.slides[13]
        for shape in s14.shapes:
            if shape.name == "TextBox 87":
                parcelas = data.get("parcelas", 6)
                valor_parcela = total_orcamento / parcelas if parcelas else total_orcamento
                set_shape_text_preserving_format(shape, f"até {parcelas}x de {formatar_moeda(valor_parcela)}")

    # 9. SLIDE 15: FORMA DE PAGAMENTO
    if len(prs.slides) >= 15:
        s15 = prs.slides[14]
        pagamentos = data.get("pagamento_etapas", [
            "x% NA ASSINATURA DO CONTRATO",
            "x% APÓS A APROVAÇÃO DO CADERNO TÉCNICO",
            "x% NO INÍCIO DA FABRICAÇÃO",
            "x% DURANTE A EXECUÇÃO",
            "x% NO INÍCIO DA INSTALAÇÃO",
            "x% APÓS A ENTREGA E APROVAÇÃO FINAL"
        ])
        tb_keys = ["TextBox 66", "TextBox 67", "TextBox 68", "TextBox 69", "TextBox 70", "TextBox 71"]
        shapes_map15 = {shape.name: shape for shape in s15.shapes}
        for k, text_val in zip(tb_keys, pagamentos):
            if k in shapes_map15:
                set_shape_text_preserving_format(shapes_map15[k], text_val)

    # 10. SLIDE 17: AGRADECIMENTO FINAL
    if len(prs.slides) >= 17:
        s17 = prs.slides[16]
        shapes_map17 = {shape.name: shape for shape in s17.shapes}
        if "TextBox 44" in shapes_map17:
            set_shape_text_preserving_format(shapes_map17["TextBox 44"], f"{mes_ano.split('/')[0].strip()} | {cidade.upper()} | {uf.upper()}")
        if "TextBox 23" in shapes_map17:
            set_shape_text_preserving_format(shapes_map17["TextBox 23"], f"{datetime.now().strftime('%d DE %B DE %Y').upper()}, {cidade.upper()} - {uf.upper()}")

    prs.save(output_pptx_path)
    return output_pptx_path

def export_com(pptx_abs_path, format_type, output_dest):
    """Usa PowerPoint COM para exportar PDF ou pasta de imagens PNG."""
    import win32com.client
    import pythoncom
    pythoncom.CoInitialize()
    
    app = win32com.client.Dispatch('PowerPoint.Application')
    # Aberto sem janela para operação silenciosa
    pres = app.Presentations.Open(pptx_abs_path, WithWindow=False)
    
    try:
        if format_type == "pdf":
            # 32 = ppSaveAsPDF
            pres.SaveAs(output_dest, 32)
        elif format_type == "png":
            # 17 = ppSaveAsPNG (salva pasta com Slide1.PNG, Slide2.PNG...)
            os.makedirs(output_dest, exist_ok=True)
            pres.SaveAs(output_dest, 17)
    finally:
        pres.Close()
        app.Quit()
        pythoncom.CoUninitialize()

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"status": "error", "message": "Faltam argumentos"}))
        sys.exit(1)

    json_input = sys.argv[1]
    if os.path.exists(json_input):
        with open(json_input, 'r', encoding='utf-8') as f:
            data = json.load(f)
    else:
        data = json.loads(json_input)

    format_type = sys.argv[2] if len(sys.argv) > 2 else "pptx"
    
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(script_dir)
    template_path = os.path.join(project_root, "public", "templates", "proposta-explan-template.pptx")
    
    if not os.path.exists(template_path):
        template_path = r"C:\Users\thiag\Downloads\PROPOSTA EDITADA - VERSÃO 1.0 - THIAGO.pptx"

    temp_dir = os.path.join(project_root, "public", "temp-propostas")
    os.makedirs(temp_dir, exist_ok=True)
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_pptx = os.path.join(temp_dir, f"proposta_{timestamp}.pptx")
    
    # 1. Gerar PPTX modificado
    process_presentation(data, template_path, output_pptx)
    
    if format_type == "pptx":
        result = {
            "status": "success",
            "format": "pptx",
            "file_url": f"/temp-propostas/proposta_{timestamp}.pptx",
            "file_path": output_pptx
        }
        print(json.dumps(result, ensure_ascii=True))
        return

    elif format_type == "pdf":
        output_pdf = os.path.join(temp_dir, f"proposta_{timestamp}.pdf")
        export_com(output_pptx, "pdf", output_pdf)
        result = {
            "status": "success",
            "format": "pdf",
            "file_url": f"/temp-propostas/proposta_{timestamp}.pdf",
            "file_path": output_pdf
        }
        print(json.dumps(result, ensure_ascii=True))
        return

    elif format_type == "preview":
        preview_folder = os.path.join(temp_dir, f"preview_{timestamp}")
        export_com(output_pptx, "png", preview_folder)
        
        # Coletar lista de imagens geradas
        files = sorted(os.listdir(preview_folder), key=lambda x: [int(c) if c.isdigit() else c for c in re.split(r'(\d+)', x)])
        slides_urls = [f"/temp-propostas/preview_{timestamp}/{f}" for f in files if f.lower().endswith(('.png', '.jpg'))]
        
        result = {
            "status": "success",
            "format": "preview",
            "slides_count": len(slides_urls),
            "slides": slides_urls,
            "pptx_url": f"/temp-propostas/proposta_{timestamp}.pptx"
        }
        print(json.dumps(result, ensure_ascii=True))
        return

if __name__ == "__main__":
    main()
