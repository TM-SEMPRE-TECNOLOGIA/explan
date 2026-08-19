from pptx import Presentation
prs = Presentation(r"C:\Users\thiag\Desktop\_projetos\Explan\.LP-ORÇAMENTO\_VERCEL\v3\public\templates\proposta-explan-template.pptx")
s1 = prs.slides[0]
print("=== SLIDE 1 SHAPES ===")
for shape in s1.shapes:
    if shape.has_text_frame:
        tf = shape.text_frame
        align = tf.paragraphs[0].alignment if tf.paragraphs else 'None'
        print(f"Name: {shape.name:15} | Left: {shape.left/360000:5.2f} cm | Top: {shape.top/360000:5.2f} cm | Width: {shape.width/360000:5.2f} cm | Align: {align} | Text: '{tf.text}'")
