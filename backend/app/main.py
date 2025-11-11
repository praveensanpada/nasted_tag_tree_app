import json
from typing import List

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import crud, schemas
from .database import SessionLocal, init_db


app = FastAPI(title="Nested Tag Tree API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for local development; tighten for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.on_event("startup")
def on_startup():
    """Initialize database and create tables automatically."""
    init_db()


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/trees", response_model=List[schemas.TreeRead])
def list_trees(db: Session = Depends(get_db)):
    rows = crud.get_trees(db)
    result: List[schemas.TreeRead] = []
    for row in rows:
        tree_dict = json.loads(row.tree_json)
        node = schemas.TagNode(**tree_dict)
        result.append(
            schemas.TreeRead(
                id=row.id,
                name=row.name,
                tree=node,
            )
        )
    return result


@app.post("/trees", response_model=schemas.TreeRead)
def create_tree(tree: schemas.TreeCreate, db: Session = Depends(get_db)):
    row = crud.create_tree(db, tree)
    tree_dict = json.loads(row.tree_json)
    return schemas.TreeRead(
        id=row.id,
        name=row.name,
        tree=schemas.TagNode(**tree_dict),
    )


@app.put("/trees/{tree_id}", response_model=schemas.TreeRead)
def update_tree(
    tree_id: int, tree: schemas.TreeUpdate, db: Session = Depends(get_db)
):
    row = crud.update_tree(db, tree_id, tree)
    if not row:
        raise HTTPException(status_code=404, detail="Tree not found")

    tree_dict = json.loads(row.tree_json)
    return schemas.TreeRead(
        id=row.id,
        name=row.name,
        tree=schemas.TagNode(**tree_dict),
    )