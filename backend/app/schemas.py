from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel


class TagNode(BaseModel):
    """
    Represents a single tag in the nested tree.

    - `name`: required string
    - `data`: optional string (for leaf nodes)
    - `children`: optional list of TagNode (for internal nodes)
    """

    name: str
    data: Optional[str] = None
    children: Optional[List["TagNode"]] = None


# Required because we reference "TagNode" inside itself
TagNode.model_rebuild()


class TreeBase(BaseModel):
    name: str
    tree: TagNode


class TreeCreate(TreeBase):
    pass


class TreeUpdate(BaseModel):
    name: Optional[str] = None
    tree: Optional[TagNode] = None


class TreeRead(TreeBase):
    id: int

    class Config:
        from_attributes = True
