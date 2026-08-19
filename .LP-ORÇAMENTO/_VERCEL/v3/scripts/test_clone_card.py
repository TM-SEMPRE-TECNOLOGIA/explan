import copy
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.enum.text import PP_ALIGN

prs = Presentation(r"C:\Users\thiag\Desktop\_projetos\Explan\.LP-ORÇAMENTO\_VERCEL\v3\public\templates\proposta-explan-template.pptx")
s12 = prs.slides[11]
s14 = prs.slides[13]

# Encontrar Group 58 (card), Group 60 (wallet icon), Group 62 (line) em Slide 12
shapes_s12 = {shape.name: shape for shape in s12.shapes}
card_group = shapes_s12.get("Group 58")
wallet_group = shapes_s12.get("Group 60")
line_group = shapes_s12.get("Group 62")

if card_group and wallet_group and line_group:
    # Clonar elementos para Slide 14
    for sp_obj, offset_x in [(card_group, 10.3), (wallet_group, 9.8), (line_group, 9.8)]:
        new_elem = copy.deepcopy(sp_obj._element)
        s14.shapes._spTree.append(new_elem)

prs.save(r"C:\Users\thiag\.gemini\antigravity-ide\brain\da395d89-9ddd-4619-af9d-f55e04761c6c\scratch\test_s14_clone.pptx")
print("Cloned successfully!")
