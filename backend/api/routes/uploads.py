from pathlib import Path
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException

router = APIRouter(prefix="/uploads", tags=["Uploads"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

import logging

logger = logging.getLogger(__name__)

@router.post("")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")

    # Generate a unique filename using pathlib
    suffix = Path(file.filename).suffix
    unique_filename = f"{uuid.uuid4()}{suffix}"
    file_path = UPLOAD_DIR / unique_filename

    try:
        content = await file.read()
        logger.info(f"Saving file to {file_path}")
        file_path.write_bytes(content)
        
        return {"url": f"/uploads/{unique_filename}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Could not save file: {str(e)}")
