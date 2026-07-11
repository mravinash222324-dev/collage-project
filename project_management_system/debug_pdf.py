import os
import django
import sys
from pathlib import Path

# Setup Django
sys.path.append('c:/Users/nanda/college-project-management-system/project_management_system')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'project_management_system.settings')
django.setup()

from authentication.models import ProjectDocument
try:
    doc = ProjectDocument.objects.filter(project_id=17).last()
    if not doc:
        print("No documents found for Project 17")
        sys.exit(1)

    print(f"Doc ID: {doc.id}")
    print(f"Name: {doc.file.name}")
    print(f"URL: {doc.file.url}")
    print(f"Path: {doc.file.path}")
    
    if os.path.exists(doc.file.path):
        print("✅ File exists on disk")
    else:
        print("❌ File MISSING on disk")

    # Try Parsing
    import PyPDF2
    try:
        reader = PyPDF2.PdfReader(doc.file.path)
        print(f"Pages: {len(reader.pages)}")
        text = reader.pages[0].extract_text()
        print(f"Page 1 Text Sample: {text[:200]}")
    except Exception as e:
        print(f"PDF Parse Error: {e}")

except Exception as e:
    print(f"Script Error: {e}")
