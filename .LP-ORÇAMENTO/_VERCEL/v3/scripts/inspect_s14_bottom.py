from pptx import Presentation
prs = Presentation(r"C:\Users\thiag\Desktop\_projetos\Explan\.LP-ORÇAMENTO\_VERCEL\v3\public\templates\proposta-explan-template.pptx")
s14 = prs.slides[13]

print("=== SLIDE 14 BOTTOM SHAPES ===")
for shape in s14.shapes:
    if shape.top / 360000 > 23.0:
        txt = shape.text_frame.text if shape.has_text_frame else ''
        print(f"[{shape.name:15}] pos=({shape.left/360000:5.2f}, {shape.top/360000:5.2f}) size={shape.width/360000:5.2f}x{shape.height/360000:5.2f} | text='{txt}'")
