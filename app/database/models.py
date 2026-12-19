
from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, DateTime, Text

from app.database.database import Base


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)

    document_id = Column(
        String,
        unique=True,
        nullable=False,
        index=True
    )

    case_id = Column(
        String,
        nullable=False,
        index=True
    )

    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    pages = Column(Integer, default=0)
    chunks_created = Column(Integer, default=0)

    upload_date = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    status = Column(String, default="uploaded")


class Contradiction(Base):
    __tablename__ = "contradictions"

    id = Column(Integer, primary_key=True, index=True)

    contradiction_id = Column(
        String,
        unique=True,
        nullable=False,
        index=True
    )

    case_id = Column(
        String,
        nullable=False,
        index=True
    )

    topic = Column(String, nullable=False)
    severity = Column(String, default="Medium")

    claims = Column(Text, nullable=False)
    explanation = Column(Text, nullable=False)

    status = Column(String, default="requires_review")

    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc)
    )


class GraphSnapshot(Base):
    __tablename__ = "graph_snapshots"

    id = Column(Integer, primary_key=True, index=True)

    case_id = Column(
        String,
        unique=True,
        nullable=False,
        index=True
    )

    graph_data = Column(Text, nullable=False)

    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )


class TimelineSnapshot(Base):
    __tablename__ = "timeline_snapshots"

    id = Column(Integer, primary_key=True, index=True)

    case_id = Column(
        String,
        unique=True,
        nullable=False,
        index=True
    )

    timeline_data = Column(Text, nullable=False)

    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc)
    )

