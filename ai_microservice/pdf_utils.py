import PyPDF2
from pptx import Presentation

def read_pdf_text(file_path: str, max_pages=10) -> str:
    """
    Reads text from a PDF file.
    Limits to max_pages to avoid huge contexts.
    """
    try:
        text = []
        with open(file_path, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            num_pages = len(reader.pages)
            
            for i in range(min(num_pages, max_pages)):
                page = reader.pages[i]
                text.append(f"--- Page {i+1} ---\n{page.extract_text()}")
                
        return "\n".join(text)
    except Exception as e:
        return f"Error reading PDF: {str(e)}"

def read_pptx_text(file_path: str, max_slides=15) -> str:
    """
    Reads text from a PPTX file.
    """
    try:
        prs = Presentation(file_path)
        text_content = []
        
        for i, slide in enumerate(prs.slides[:max_slides]):
            slide_text = []
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                     slide_text.append(shape.text)
            
            if slide_text:
                text_content.append(f"--- Slide {i+1} ---\n" + "\n".join(slide_text))
                
        return "\n".join(text_content)
    except Exception as e:
        return f"Error reading PPTX: {str(e)}"
