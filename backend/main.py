import os
import io
import json
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
import PyPDF2
try:
    import docx as python_docx
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False

try:
    from PIL import Image
    PIL_AVAILABLE = True
except ImportError:
    PIL_AVAILABLE = False

import google.generativeai as genai
from dotenv import load_dotenv
from pathlib import Path

import models
from database import engine, get_db
from auth import get_password_hash, verify_password, create_access_token

# Load environment variables - try .env.local first, then .env
env_local_path = Path(__file__).parent / ".env.local"
env_path = Path(__file__).parent / ".env"

if env_local_path.exists():
    load_dotenv(dotenv_path=env_local_path)
else:
    load_dotenv(dotenv_path=env_path)

# Create DB tables
models.Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI()

# Configure CORS
origins = [
    "http://localhost:3000",
    "https://clo-plo-gen.netlify.app",  # Production React app on Netlify
]
env_origins = os.getenv("ALLOWED_ORIGINS")
if env_origins:
    origins.extend([o.strip() for o in env_origins.split(",")])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini Client
api_key = os.getenv("GEMINI_API_KEY")
if api_key and api_key != "your_api_key_here":
    genai.configure(api_key=api_key)
    print(f"✅ Gemini API configured (key: {api_key[:10]}...)")
else:
    print("❌ WARNING: GEMINI_API_KEY is not set or is invalid.")

class UserCreate(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class PLOCoverageResponse(BaseModel):
    name: str
    coverage: int

@app.post("/api/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    new_user = models.User(name=user.name, email=user.email, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token = create_access_token(data={"sub": new_user.email})
    return {"id": new_user.id, "name": new_user.name, "email": new_user.email, "role": new_user.role, "access_token": access_token}

@app.post("/api/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
        
    access_token = create_access_token(data={"sub": db_user.email})
    return {"id": db_user.id, "name": db_user.name, "email": db_user.email, "role": db_user.role, "access_token": access_token}

@app.get("/api/users")
def get_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return [{"id": u.id, "name": u.name, "email": u.email, "role": u.role} for u in users]

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Helper function to extract text from a PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading PDF: {str(e)}")

def extract_text_from_docx(file_bytes: bytes) -> str:
    """Helper function to extract text from a DOCX file"""
    if not DOCX_AVAILABLE:
        raise HTTPException(status_code=500, detail="python-docx is not installed. Run: pip install python-docx")
    try:
        doc = python_docx.Document(io.BytesIO(file_bytes))
        text = "\n".join([para.text for para in doc.paragraphs])
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading DOCX: {str(e)}")

def extract_text_from_image_with_gemini(file_bytes: bytes, filename: str) -> str:
    """Use Gemini vision to extract text from image files"""
    if not PIL_AVAILABLE:
        raise HTTPException(status_code=500, detail="Pillow is not installed. Run: pip install Pillow")
    try:
        image = Image.open(io.BytesIO(file_bytes))
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content([
            "Extract all text from this document image. Return only the extracted text, nothing else.",
            image
        ])
        return response.text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading image file: {str(e)}")

@app.post("/api/generate_clos")
async def generate_clos(document: UploadFile = File(...)):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_api_key_here":
        raise HTTPException(status_code=500, detail="Gemini API Key is missing. Please configure .env.local file.")

    filename = document.filename.lower()
    content = await document.read()

    # Route to the appropriate extractor based on file type
    image_extensions = ('.png', '.jpg', '.jpeg', '.tiff', '.tif')
    if filename.endswith('.pdf'):
        syllabus_text = extract_text_from_pdf(content)
    elif filename.endswith(('.docx', '.doc')):
        syllabus_text = extract_text_from_docx(content)
    elif filename.endswith(image_extensions):
        syllabus_text = extract_text_from_image_with_gemini(content, filename)
    else:
        raise HTTPException(status_code=400, detail="Unsupported file type. Please upload a PDF, DOCX, PNG, JPG, or TIFF file.")

    if not syllabus_text.strip():
        raise HTTPException(status_code=400, detail="No text could be extracted from the file.")
        
    # Construct the AI Prompt
    prompt = f"""
    You are an expert in education, curriculum design, and Bloom's Taxonomy.
    Read the following course syllabus and generate 4 to 6 Course Learning Outcomes (CLOs).
    For each CLO, determine the appropriate Bloom's Taxonomy level (Remember, Understand, Apply, Analyze, Evaluate, Create).
    
    Return your response strictly as a valid JSON array of objects, with NO markdown formatting, NO code blocks, and NO extra text.
    The structure of each object must exactly match this format:
    [
      {{
        "id": "CLO1",
        "description": "Your generated description here",
        "bloomLevel": "Apply",
        "mappedPLOs": []
      }}
    ]
    
    Here is the syllabus text:
    ---
    {syllabus_text[:20000]}  # Limit text size to prevent token overflow
    ---
    """
    
    try:
        # Generate content with Gemini
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content(prompt)
        response_text = response.text.strip()
        
        # Clean up the response in case it includes markdown formatting like ```json
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
            
        # Parse JSON
        clos_data = json.loads(response_text)
        return clos_data
        
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse AI response into JSON. AI returned: " + response.text)
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg:
            raise HTTPException(status_code=429, detail="Gemini API rate limit exceeded. Please try again later.")
        raise HTTPException(status_code=500, detail=f"AI generation failed: {error_msg}")

from typing import Union, List, Optional
from pydantic import BaseModel

class CLOItem(BaseModel):
    id: str
    description: str
    bloomLevel: Union[str, int]
    mappedPLOs: Optional[List[str]] = []

@app.post("/api/map_plos")
async def map_plos(clos: list[CLOItem]):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_api_key_here":
        raise HTTPException(status_code=500, detail="Gemini API Key is missing. Please configure .env.local file.")

    prompt = f"""
    You are an expert in education and curriculum design.
    Given the following Course Learning Outcomes (CLOs), map each CLO to 1-3 appropriate Program Learning Outcomes (PLOs) from this list: ['PLO1', 'PLO2', 'PLO3', 'PLO4', 'PLO5', 'PLO6', 'PLO7', 'PLO8', 'PLO9', 'PLO10'].
    
    CLOs:
    {json.dumps([clo.model_dump() if hasattr(clo, 'model_dump') else clo.dict() for clo in clos], indent=2)}

    Return your response strictly as a valid JSON array of objects, with NO markdown formatting, NO code blocks, and NO extra text.
    The structure of each object must exactly match this format, including the original fields and a new "mappedPLOs" array:
    [
      {{
        "id": "CLO1",
        "description": "...",
        "bloomLevel": "...",
        "mappedPLOs": ["PLO1", "PLO3"]
      }}
    ]
    """
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content(prompt)
        response_text = response.text.strip()
        
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
            
        mapped_clos = json.loads(response_text)
        return mapped_clos
        
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Failed to parse AI response into JSON.")
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg:
            raise HTTPException(status_code=429, detail="Gemini API rate limit exceeded. Please try again later.")
        raise HTTPException(status_code=500, detail=f"AI mapping failed: {error_msg}")

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
