from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor
from pptx.util import Inches, Pt, Emu
from pptx.enum.text import PP_ALIGN

prs = Presentation(r"C:\Users\thiag\Desktop\_projetos\Explan\.LP-ORÇAMENTO\_VERCEL\v3\public\templates\proposta-explan-template.pptx")
s14 = prs.slides[13]

shapes_map14 = {shape.name: shape for shape in s14.shapes}
if "TextBox 86" in shapes_map14:
    shapes_map14["TextBox 86"].left = -9999999

# Criar card perfeito idêntico ao Slide 12
box = s14.shapes.add_shape(
    MSO_SHAPE.RECTANGLE,
    int(21.77 * 360000), int(24.2 * 360000),
    int(27.23 * 360000), int(3.2 * 360000)
)
box.fill.background() # Transparente / fundo limpo
box.line.color.rgb = RGBColor(159, 122, 85) # Cor da borda #9F7A55
box.line.width = Pt(1.2)

# Adicionar texto dentro
tb = box.text_frame
tb.word_wrap = False
p = tb.paragraphs[0]
p.alignment = PP_ALIGN.CENTER
r = p.add_run()
r.text = "Parcelamento: até 6x de R$ 17.408,33"
r.font.name = "Archivo"
r.font.size = Pt(19)
r.font.bold = True
r.font.color.rgb = RGBColor(159, 122, 85)

if "TextBox 87" in shapes_map14:
    shapes_map14["TextBox 87"].left = -9999999

prs.save(r"C:\Users\thiag\.gemini\antigravity-ide\brain\da395d89-9ddd-4619-af9d-f55e04761c6c\scratch\test_s14_box.pptx")
print("Saved clean s14 box!")
