import json
from typing import List, Optional

from sqlalchemy.orm import Session

from . import models, schemas


def get_trees(db: Session) -> List[models.TreeHierarchy]:
    return db.query(models.TreeHierarchy).order_by(models.TreeHierarchy.id).all()


def get_tree(db: Session, tree_id: int) -> Optional[models.TreeHierarchy]:
    return (
        db.query(models.TreeHierarchy)
        .filter(models.TreeHierarchy.id == tree_id)
        .first()
    )


def create_tree(db: Session, tree_in: schemas.TreeCreate) -> models.TreeHierarchy:
    db_tree = models.TreeHierarchy(
        name=tree_in.name,
        tree_json=json.dumps(tree_in.tree.model_dump(exclude_none=True)),
    )
    db.add(db_tree)
    db.commit()
    db.refresh(db_tree)
    return db_tree


def update_tree(
    db: Session, tree_id: int, tree_in: schemas.TreeUpdate
) -> Optional[models.TreeHierarchy]:
    db_tree = get_tree(db, tree_id)
    if not db_tree:
        return None

    if tree_in.name is not None:
        db_tree.name = tree_in.name
    if tree_in.tree is not None:
        db_tree.tree_json = json.dumps(
            tree_in.tree.model_dump(exclude_none=True)
        )

    db.commit()
    db.refresh(db_tree)
    return db_tree