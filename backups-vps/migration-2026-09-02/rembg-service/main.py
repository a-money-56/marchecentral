import io
import os
import logging
from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.responses import Response
from PIL import Image
from rembg import remove, new_session

app = FastAPI()

SERVICE_KEY = os.environ.get("REMBG_SERVICE_KEY", "")
ALLOWED_ORIGINS = os.environ.get("REMBG_ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

MAX_SIZE = 10 * 1024 * 1024
SESSION = new_session("silueta")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/clean-photo")
async def clean_photo(
    file: UploadFile = File(...),
    bg_type: str = Form(default="color"),      # 'transparent' ou 'color'
    bg_color: str = Form(default="#F3F4F6"),   # Code HEX (ex: #FFFFFF pour blanc, #F3F4F6 pour gris clair)
    x_service_key: str | None = Header(default=None),
):
    if SERVICE_KEY and x_service_key != SERVICE_KEY:
        raise HTTPException(401, "Clé de service invalide")

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "Fichier non-image")

    contents = await file.read()
    if len(contents) > MAX_SIZE:
        raise HTTPException(400, "Fichier trop volumineux (max 10 Mo)")

    try:
        # 1. Lecture robuste de l'image (gère les erreurs de format/HEIC)
        try:
            input_image = Image.open(io.BytesIO(contents)).convert("RGBA")
        except Exception as img_err:
            logging.error(f"Erreur ouverture image: {img_err}")
            raise HTTPException(400, "Format d'image non supporté ou fichier corrompu. Veuillez utiliser JPG ou PNG.")

        # 2. Suppression de l'arrière-plan
        output_image = remove(input_image, session=SESSION)

        # 3. Redimensionnement dans un carré 800x800
        canvas_size = 800
        original_width, original_height = output_image.size
        scale = min(canvas_size / original_width, canvas_size / original_height)
        new_width = int(original_width * scale)
        new_height = int(original_height * scale)
        resized = output_image.resize((new_width, new_height), Image.Resampling.LANCZOS)

        # 4. Application du fond choisi
        if bg_type == "transparent":
            final_image = resized
            media_type = "image/png"
            buffer = io.BytesIO()
            final_image.save(buffer, format="PNG", optimize=True)
        else:
            # Conversion HEX en RGB
            hex_color = bg_color.lstrip('#')
            rgb = tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))
            background = Image.new("RGBA", (canvas_size, canvas_size), rgb + (255,))
            
            x = (canvas_size - new_width) // 2
            y = (canvas_size - new_height) // 2
            background.paste(resized, (x, y), resized)
            
            final_image = background.convert("RGB")
            media_type = "image/jpeg"
            buffer = io.BytesIO()
            final_image.save(buffer, format="JPEG", quality=88, optimize=True)

        return Response(content=buffer.getvalue(), media_type=media_type)

    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Erreur critique traitement image: {e}")
        raise HTTPException(500, "Erreur interne lors du traitement de l'image.")
