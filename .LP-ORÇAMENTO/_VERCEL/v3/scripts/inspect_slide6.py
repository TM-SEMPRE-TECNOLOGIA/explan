from pptx import Presentation
prs = Presentation(r"C:\Users\thiag\Desktop\_projetos\Explan\.LP-ORÇAMENTO\_VERCEL\v3\public\templates\proposta-explan-template.pptx")
s6 = prs.slides[5]
print("=== SLIDE 6 SHAPES ===")
for shape in s6.shapes:
    txt = shape.text_frame.text.replace('\n', ' ') if shape.has_text_frame else ''
    print(f"[{shape.name:15}] ({shape.left/360000:5.2f}, {shape.top/360000:5.2f}) cm | {shape.width/360000:5.2f}x{shape.height/360000:5.2f} cm | '{txt}'")
