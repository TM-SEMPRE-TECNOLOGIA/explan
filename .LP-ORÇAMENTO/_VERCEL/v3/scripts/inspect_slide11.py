from pptx import Presentation
prs = Presentation(r"C:\Users\thiag\Desktop\_projetos\Explan\.LP-ORÇAMENTO\_VERCEL\v3\public\templates\proposta-explan-template.pptx")
s11 = prs.slides[10]
print("=== SLIDE 11 SHAPES ===")
for shape in s11.shapes:
    txt = shape.text_frame.text.replace('\n', ' ') if shape.has_text_frame else ''
    print(f"Name: {shape.name:15} | Type: {str(shape.shape_type):20} | Pos: ({shape.left/360000:5.2f}, {shape.top/360000:5.2f}) cm | Size: {shape.width/360000:5.2f}x{shape.height/360000:5.2f} cm | Text: '{txt}'")
