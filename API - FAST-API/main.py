from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from passlib.context import CryptContext

# =====================================================================
# CATATAN: Blok demo ppwd_context yang ada di kode dosen sudah dihapus.
# Alasan: blok tersebut dieksekusi setiap kali server start, memperlambat
# startup, mengotori log, dan memicu warning "error reading bcrypt version".
# Fungsi verifikasi login tetap berjalan karena hash asli sudah tersimpan
# di dalam users_db.
# =====================================================================

# FASTAPI
app = FastAPI(
    title="FastAPI CRUD + JWT",
    version="1.0.0"
)

# CORS (Agar Next.js di port 3000 bisa akses FastAPI di port 8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# JWT CONFIGURATION
# Ganti SECRET_KEY dengan string acak yang aman.
# Anda bisa generate dengan: python -c "import secrets; print(secrets.token_hex(32))"
SECRET_KEY = "fa5abd11517f481201aec55ca83c52474232c085754e8e20cca1ea480f6e4886"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# PASSWORD HASH CONTEXT (Digunakan untuk verifikasi password login)
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

# HTTP BEARER (Untuk mengekstrak token dari header Authorization)
security = HTTPBearer()

# ==================== MODEL DATA ====================
class Item(BaseModel):
    name: Optional[str] = None
    stock: Optional[int] = None
    description: Optional[str] = None
    price: Optional[float] = None

class LoginRequest(BaseModel):
    username: str
    password: str

# ==================== SIMULASI DATABASE ====================
users_db = {
    "admin": {
        "username": "admin",
        # Password asli: agung123
        # Hash ini di-generate menggunakan bcrypt
        "hashed_password": "$2b$12$CIbJ.ODZfx3Q/iimd6jhaOZWTrlcRjfR2ZHGe2GaW1Jkksl2BhOXq",
        "role": "admin",
    }
}

items_db = {}

# ==================== FUNGSI HELPER ====================

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Memverifikasi apakah password yang diketik user cocok dengan hash di database."""
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        return False

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Membuat JWT token baru."""
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """
    Fungsi dependency untuk memvalidasi token JWT pada endpoint yang dilindungi.
    Akan otomatis dipanggil oleh FastAPI jika endpoint memiliki Depends(get_current_user).
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token tidak valid atau telah kedaluwarsa.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    token = credentials.credentials

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        role = payload.get("role")

        if not username or not role:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = users_db.get(username)
    if user is None:
        raise credentials_exception

    return user

# ==================== ENDPOINTS ====================

@app.get("/")
async def root():
    """Endpoint health check."""
    return {
        "message": "FastAPI CRUD API is running",
        "authentication": "JWT",
    }

@app.post("/login")
async def login(request: LoginRequest):
    """Endpoint untuk login dan mendapatkan token JWT."""
    user = users_db.get(request.username)
    
    # 1. Cek apakah username ada
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Username atau password salah",
        )
        
    # 2. Cek apakah password cocok
    if not verify_password(request.password, user["hashed_password"]):
        raise HTTPException(
            status_code=401,
            detail="Username atau password salah",
        )
        
    # 3. Generate JWT Token
    access_token = create_access_token({
        "sub": user["username"],
        "role": user["role"],
    })
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
    }

@app.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    """Endpoint untuk mengecek info user yang sedang login (Butuh JWT)."""
    return {
        "username": current_user["username"],
        "role": current_user["role"],
    }

# --- CRUD ITEMS (STOCK BARANG) ---

@app.post("/items/{item_id}")
async def create_item(
    item_id: int,
    item: Item,
    current_user: dict = Depends(get_current_user) # Butuh JWT
):
    """Endpoint untuk membuat item baru (Butuh JWT)."""
    if item_id in items_db:
        raise HTTPException(
            status_code=409,
            detail="Item already exists"
        )
    items_db[item_id] = item.model_dump()
    return {
        "message": f"Item created successfully by {current_user['username']}",
        "item": items_db[item_id],
    }

@app.get("/items/{item_id}")
async def read_item(item_id: int):
    """Endpoint untuk membaca item (Tidak butuh JWT / Public)."""
    if item_id not in items_db:
        raise HTTPException(
            status_code=404,
            detail="Item nggak Ada"
        )
    return {
        "item_id": item_id,
        "item": items_db[item_id],
    }

@app.put("/items/{item_id}")
async def update_item(
    item_id: int,
    item: Item,
    current_user: dict = Depends(get_current_user) # Butuh JWT
):
    """Endpoint untuk mengupdate item (Butuh JWT)."""
    if item_id not in items_db:
        raise HTTPException(
            status_code=404,
            detail="Item not found"
        )
    items_db[item_id] = item.model_dump()
    return {
        "message": f"Item updated successfully by {current_user['username']}",
        "item": items_db[item_id],
    }

@app.delete("/items/{item_id}")
async def delete_item(
    item_id: int,
    current_user: dict = Depends(get_current_user) # Butuh JWT
):
    """Endpoint untuk menghapus item (Butuh JWT)."""
    if item_id not in items_db:
        raise HTTPException(
            status_code=404,
            detail="Item not found"
        )
    deleted_item = items_db.pop(item_id)
    return {
        "message": f"Item deleted successfully by {current_user['username']}",
        "deleted_item": deleted_item,
    }