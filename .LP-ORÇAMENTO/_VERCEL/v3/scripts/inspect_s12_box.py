from pptx import Presentation
prs = Presentation(r"C:\Users\thiag\Desktop\_projetos\Explan\.LP-ORÇAMENTO\_VERCEL\v3\public\templates\proposta-explan-template.pptx")
s12 = prs.slides[11]

for shape in s12.shapes:
    if shape.name in ["Group 58", "Group 60", "Group 62", "TextBox 64"]:
        print(f"[{shape.name}] type={shape.shape_type} pos=({shape.left/360000:.2f}, {shape.top/360000:.2f}) size={shape.width/360000:.2f}x{shape.height/360000:.2f}")
        if shape.shape_type == 6: # Group
            print(f"  children count: {len(shape.shapes)}")
            for child in shape.shapes:
                print(f"    child: {child.name} type={child.shape_type} pos=({child.left/360000:.2f}, {child.top/360000:.2f}) size={child.width/360000:.2f}x{child.height/360000:.2f}")
