from pptx import Presentation
prs = Presentation(r"C:\Users\thiag\Desktop\_projetos\Explan\.LP-ORÇAMENTO\_VERCEL\v3\public\templates\proposta-explan-template.pptx")

for s_idx in [5, 10, 11, 12, 13]: # slides 6, 11, 12, 13, 14
    slide = prs.slides[s_idx]
    print(f"\n==================== SLIDE {s_idx + 1} ====================")
    for shape in slide.shapes:
        txt = shape.text_frame.text.replace('\n', ' ') if shape.has_text_frame else ''
        if txt or "Group" in shape.name:
            print(f"[{shape.name:15}] ({shape.left/360000:5.2f}, {shape.top/360000:5.2f}) cm | {shape.width/360000:5.2f}x{shape.height/360000:5.2f} cm | '{txt[:60]}'")
