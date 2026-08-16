"""
Gerador de Propostas Explan
Manipula o template PPTX via python-pptx e exporta via PowerPoint COM (PDF/PNG).
"""
import os
import sys
import json
import re
import copy
import shutil
from datetime import datetime

# Windows encoding fix
sys.stdout.reconfigure(encoding='utf-8')

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.enum.text import PP_ALIGN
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

def set_shape_text_preserving_format(shape, new_text, force_align=None, force_size_pt=None):
    """Substitui o texto de uma shape preservando a formatação do primeiro run e o alinhamento."""
    if not shape.has_text_frame:
        return
    tf = shape.text_frame
    if not tf.paragraphs:
        p = tf.add_paragraph()
        r = p.add_run()
        r.text = str(new_text)
        if force_align is not None:
            p.alignment = force_align
        if force_size_pt is not None:
            r.font.size = Pt(force_size_pt)
        return

    first_run = None
    original_align = tf.paragraphs[0].alignment
    for p in tf.paragraphs:
        for r in p.runs:
            first_run = r
            break
        if first_run:
            break

    font_name = first_run.font.name if first_run else "Archivo"
    font_size = Pt(force_size_pt) if force_size_pt else (first_run.font.size if first_run and first_run.font.size else Pt(16))
    font_bold = first_run.font.bold if first_run else None
    font_italic = first_run.font.italic if first_run else None
    font_color_rgb = None
    try:
        if first_run and first_run.font.color and first_run.font.color.rgb:
            font_color_rgb = first_run.font.color.rgb
    except:
        pass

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
    
    if force_align is not None:
        p.alignment = force_align
    elif original_align is not None:
        p.alignment = original_align

def hide_shape(shape):
    """Oculta uma forma movendo-a para fora da área visível do slide."""
    try:
        shape.left = -9999999
        shape.top = -9999999
    except:
        pass

def fix_slide_6_timeline(slide):
    """Corrige largura dos textboxes de etapas no Slide 6 para evitar encavalamento de letras."""
    stage_boxes = ["TextBox 37", "TextBox 38", "TextBox 39", "TextBox 40", "TextBox 41", "TextBox 42", "TextBox 43", "TextBox 44"]
    for shape in slide.shapes:
        if shape.name in stage_boxes and shape.has_text_frame:
            tf = shape.text_frame
            tf.word_wrap = True
            tf.margin_left = Emu(0)
            tf.margin_right = Emu(0)
            tf.margin_top = Emu(0)
            tf.margin_bottom = Emu(0)
            shape.width = int(shape.width * 1.35)
            for p in tf.paragraphs:
                for r in p.runs:
                    if r.font.size and r.font.size > Pt(12):
                        r.font.size = Pt(11.5)

def process_investment_slide(slide, ambientes_slice, total_orcamento):
    """Manipula com precisão cirúrgica os 5 slots de investimento de um slide."""
    slot_definitions = [
        {
            "name_key": "TextBox 20",
            "desc_key": "TextBox 21",
            "val_key": "TextBox 24",
            "all_shape_names": ["Group 14", "Group 16", "Group 18", "TextBox 20", "TextBox 21", "Group 22", "TextBox 24"]
        },
        {
            "name_key": "TextBox 31",
            "desc_key": "TextBox 32",
            "val_key": "TextBox 35",
            "all_shape_names": ["Group 25", "Group 27", "Group 29", "TextBox 31", "TextBox 32", "Group 33", "TextBox 35"]
        },
        {
            "name_key": "TextBox 78",
            "desc_key": "TextBox 42",
            "val_key": "TextBox 45",
            "all_shape_names": ["Group 36", "Group 38", "Group 40", "TextBox 78", "TextBox 42", "Group 43", "TextBox 45"]
        },
        {
            "name_key": "TextBox 52",
            "desc_key": "TextBox 53",
            "val_key": "TextBox 56",
            "all_shape_names": ["Group 46", "Group 48", "Group 50", "TextBox 52", "TextBox 53", "Group 54", "TextBox 56"]
        },
        {
            "name_key": "TextBox 63",
            "desc_key": "TextBox 64",
            "val_key": "TextBox 67",
            "all_shape_names": ["Group 57", "Group 59", "Group 61", "TextBox 63", "TextBox 64", "Group 65", "TextBox 67"]
        }
    ]

    shapes_map = {shape.name: shape for shape in slide.shapes}

    for slot_idx, slot in enumerate(slot_definitions):
        if slot_idx < len(ambientes_slice):
            amb = ambientes_slice[slot_idx]
            if slot["name_key"] in shapes_map:
                set_shape_text_preserving_format(shapes_map[slot["name_key"]], amb.get("nome", ""))
            
            if slot["desc_key"] in shapes_map:
                desc = amb.get("descricao", "")
                if desc:
                    set_shape_text_preserving_format(shapes_map[slot["desc_key"]], desc)
                else:
                    set_shape_text_preserving_format(shapes_map[slot["desc_key"]], "Soluções planejadas sob medida para o ambiente.")
            
            if slot["val_key"] in shapes_map:
                set_shape_text_preserving_format(shapes_map[slot["val_key"]], formatar_moeda(amb.get("total", 0)))
        else:
            for shape_name in slot["all_shape_names"]:
                if shape_name in shapes_map:
                    hide_shape(shapes_map[shape_name])

    # Preencher Total Geral com fonte perfeitamente encaixada (22pt) e alinhada com o rótulo
    if "TextBox 77" in shapes_map:
        tb77 = shapes_map["TextBox 77"]
        tb77.top = int(24.1 * 360000)
        tb77.height = int(1.5 * 360000)
        tb77.text_frame.margin_top = Emu(0)
        tb77.text_frame.margin_bottom = Emu(0)
        tb77.text_frame.margin_right = Emu(0)
        set_shape_text_preserving_format(tb77, formatar_moeda(total_orcamento), force_size_pt=22, force_align=PP_ALIGN.RIGHT)

def process_presentation(data, template_path, output_pptx_path):
    prs = Presentation(template_path)
    
    mes_ano = data.get("mes_ano", datetime.now().strftime("%B / %Y")).upper()
    prazo = data.get("prazo", "65")
    descricao = data.get("descricao", "")
    ambientes = data.get("ambientes", [])
    total_orcamento = data.get("total", 0)
    if not total_orcamento and ambientes:
        total_orcamento = sum(float(a.get("total", 0) or 0) for a in ambientes)

    parcelas = data.get("parcelas", 6)
    valor_parcela = total_orcamento / parcelas if parcelas else total_orcamento
    texto_parcelamento = f"Parcelamento: até {parcelas}x de {formatar_moeda(valor_parcela)}"

    # 1. SLIDE 01: CAPA
    if len(prs.slides) >= 1:
        s1 = prs.slides[0]
        shapes_map1 = {shape.name: shape for shape in s1.shapes}
        if "TextBox 32" in shapes_map1:
            tb32 = shapes_map1["TextBox 32"]
            if "TextBox 31" in shapes_map1:
                tb31 = shapes_map1["TextBox 31"]
                tb32.left = tb31.left
                tb32.width = tb31.width
            set_shape_text_preserving_format(tb32, mes_ano, force_align=PP_ALIGN.CENTER)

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

    # 4. SLIDE 06: ETAPAS DA EXECUÇÃO (Correção de letras encavaladas)
    if len(prs.slides) >= 6:
        fix_slide_6_timeline(prs.slides[5])

    # 5. SLIDE 09: CRONOGRAMA
    if len(prs.slides) >= 9:
        s9 = prs.slides[8]
        for shape in s9.shapes:
            if shape.name == "TextBox 89":
                set_shape_text_preserving_format(shape, f"até {prazo} dias úteis")

    # 6. SLIDE 11: INVESTIMENTO 1 (Primeiros 5 ambientes)
    if len(prs.slides) >= 11:
        s11 = prs.slides[10]
        process_investment_slide(s11, ambientes[:5], total_orcamento)

    # 7. SLIDE 12: LINHA PREMIUM (PARCELAMENTO EM 1 LINHA DENTRO DA CAIXA)
    if len(prs.slides) >= 12:
        s12 = prs.slides[11]
        shapes_map12 = {shape.name: shape for shape in s12.shapes}
        if "TextBox 64" in shapes_map12:
            tb64 = shapes_map12["TextBox 64"]
            tb64.width = int(21.5 * 360000)
            tb64.left = int(18.5 * 360000)
            tb64.top = int(24.6 * 360000)
            tb64.text_frame.word_wrap = False
            tb64.text_frame.margin_left = Emu(0)
            tb64.text_frame.margin_right = Emu(0)
            set_shape_text_preserving_format(tb64, texto_parcelamento, force_size_pt=19, force_align=PP_ALIGN.LEFT)

    # 8. SLIDE 13: INVESTIMENTO 2 (Ambientes 6 a 10 ou mesmos se <= 5)
    if len(prs.slides) >= 13:
        s13 = prs.slides[12]
        if len(ambientes) > 5:
            process_investment_slide(s13, ambientes[5:10], total_orcamento)
        else:
            process_investment_slide(s13, ambientes[:5], total_orcamento)

    # 9. SLIDE 14: LINHA MASTER (CAIXA IDÊNTICA A LINHA PREMIUM E PARCELAMENTO EM 1 LINHA)
    if len(prs.slides) >= 14:
        s14 = prs.slides[13]
        shapes_map14 = {shape.name: shape for shape in s14.shapes}
        
        if "TextBox 86" in shapes_map14:
            hide_shape(shapes_map14["TextBox 86"])
        if "TextBox 87" in shapes_map14:
            hide_shape(shapes_map14["TextBox 87"])
            
        from pptx.enum.shapes import MSO_SHAPE
        from pptx.dml.color import RGBColor
        
        # Criar card perfeito idêntico ao Slide 12
        box = s14.shapes.add_shape(
            MSO_SHAPE.RECTANGLE,
            int(21.77 * 360000), int(24.0 * 360000),
            int(27.05 * 360000), int(3.4 * 360000)
        )
        box.fill.background()
        box.line.color.rgb = RGBColor(159, 122, 85) # #9F7A55
        box.line.width = Pt(1.2)
        
        tb = box.text_frame
        tb.word_wrap = False
        tb.margin_left = Emu(0)
        tb.margin_right = Emu(0)
        p = tb.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        r = p.add_run()
        r.text = texto_parcelamento
        r.font.name = "Archivo"
        r.font.size = Pt(19)
        r.font.bold = True
        r.font.color.rgb = RGBColor(159, 122, 85)

    # 10. SLIDE 15: FORMA DE PAGAMENTO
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

    # 11. SLIDE 17: AGRADECIMENTO FINAL (SEDE GOIÂNIA - GO FIXA)
    if len(prs.slides) >= 17:
        s17 = prs.slides[16]
        shapes_map17 = {shape.name: shape for shape in s17.shapes}
        if "TextBox 44" in shapes_map17:
            set_shape_text_preserving_format(shapes_map17["TextBox 44"], f"{mes_ano.split('/')[0].strip()} | GOIÂNIA | GO")
        if "TextBox 23" in shapes_map17:
            set_shape_text_preserving_format(shapes_map17["TextBox 23"], f"{datetime.now().strftime('%d DE %B DE %Y').upper()}, GOIÂNIA - GO")

    prs.save(output_pptx_path)
    return output_pptx_path

def export_com(pptx_abs_path, format_type, output_dest):
    """Usa PowerPoint COM para exportar PDF ou pasta de imagens PNG."""
    import win32com.client
    import pythoncom
    pythoncom.CoInitialize()
    
    app = win32com.client.Dispatch('PowerPoint.Application')
    pres = app.Presentations.Open(pptx_abs_path, WithWindow=False)
    
    try:
        if format_type == "pdf":
            pres.SaveAs(output_dest, 32)
        elif format_type == "png":
            os.makedirs(output_dest, exist_ok=True)
            pres.SaveAs(output_dest, 17)
    finally:
        pres.Close()
        app.Quit()
        pythoncom.CoUninitialize()

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"status": "error", "message": "Faltam argumentos"}, ensure_ascii=True))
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
        sys.stdout.buffer.write(json.dumps(result, ensure_ascii=True).encode('ascii') + b'\n')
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
        sys.stdout.buffer.write(json.dumps(result, ensure_ascii=True).encode('ascii') + b'\n')
        return

    elif format_type == "preview":
        preview_folder = os.path.join(temp_dir, f"preview_{timestamp}")
        export_com(output_pptx, "png", preview_folder)
        
        files = sorted(os.listdir(preview_folder), key=lambda x: [int(c) if c.isdigit() else c for c in re.split(r'(\d+)', x)])
        slides_urls = [f"/temp-propostas/preview_{timestamp}/{f}" for f in files if f.lower().endswith(('.png', '.jpg'))]
        
        result = {
            "status": "success",
            "format": "preview",
            "slides_count": len(slides_urls),
            "slides": slides_urls,
            "pptx_url": f"/temp-propostas/proposta_{timestamp}.pptx"
        }
        sys.stdout.buffer.write(json.dumps(result, ensure_ascii=True).encode('ascii') + b'\n')
        return

if __name__ == "__main__":
    main()
