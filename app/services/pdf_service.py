import pymupdf
from pathlib import Path


def extract_text_from_pdf(file_path: str):
    """
    Extract text from every page of a PDF.
    Returns extracted text along with page numbers.
    """

    pdf_path = Path(file_path)

    if not pdf_path.exists():
        raise FileNotFoundError("PDF file not found")

    extracted_pages = []

    try:
        with pymupdf.open(pdf_path) as pdf:
            if pdf.is_encrypted:
                raise ValueError("Password-protected PDFs are not supported")

            for page_number, page in enumerate(pdf, start=1):
                text = page.get_text("text").strip()

                extracted_pages.append({
                    "page_number": page_number,
                    "text": text
                })

        return extracted_pages

    except pymupdf.FileDataError as error:
        raise ValueError("Invalid or corrupted PDF file") from error
