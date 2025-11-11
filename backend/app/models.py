from sqlalchemy import Column, Integer, String, Text, DateTime, func

from .database import Base


class TreeHierarchy(Base):
    __tablename__ = "tree_hierarchies"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    tree_json = Column(Text, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )