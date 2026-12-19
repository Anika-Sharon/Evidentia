
import json

import networkx as nx

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import GraphSnapshot

from app.services.vector_service import get_case_chunks
from app.services.entity_service import extract_entities


router = APIRouter(prefix="/api/graph", tags=["Graph"])


class GraphRequest(BaseModel):
    case_id: str


def build_case_graph(case_id: str):
    if not case_id or not case_id.strip():
        raise ValueError("Case ID is required")

    chunks = get_case_chunks(case_id)

    graph = nx.DiGraph()

    for chunk in chunks:
        extracted = extract_entities(chunk["text"])

        entities = extracted.get("entities", [])
        relationships = extracted.get("relationships", [])

        for entity in entities:
            name = entity.get("name", "").strip()
            entity_type = entity.get("type", "UNKNOWN")

            if not name:
                continue

            if not graph.has_node(name):
                graph.add_node(name, label=name, type=entity_type)

            elif graph.nodes[name]["type"] == "UNKNOWN":
                graph.nodes[name]["type"] = entity_type

        for relationship in relationships:
            source = relationship.get("source", "").strip()
            target = relationship.get("target", "").strip()
            relation = relationship.get("relation", "")

            if not source or not target:
                continue

            if source not in graph or target not in graph:
                continue

            graph.add_edge(
                source,
                target,
                label=relation,
                evidence_id=chunk["chunk_id"],
                document_name=chunk["document_name"],
                page_number=chunk["page_number"]
            )

    nodes = [
        {
            "id": str(node),
            "label": data["label"],
            "type": data["type"]
        }
        for node, data in graph.nodes(data=True)
    ]

    edges = [
        {
            "source": str(source),
            "target": str(target),
            "label": data["label"],
            "evidence_id": data["evidence_id"],
            "document_name": data["document_name"],
            "page_number": data["page_number"]
        }
        for source, target, data in graph.edges(data=True)
    ]

    return {"nodes": nodes, "edges": edges}


@router.post("/generate")
def generate_graph(
    request: GraphRequest,
    db: Session = Depends(get_db)
):
    try:
        result = build_case_graph(request.case_id)

        snapshot = db.query(GraphSnapshot).filter(
            GraphSnapshot.case_id == request.case_id
        ).first()

        graph_json = json.dumps(result)

        if snapshot:
            snapshot.graph_data = graph_json
        else:
            snapshot = GraphSnapshot(
                case_id=request.case_id,
                graph_data=graph_json
            )
            db.add(snapshot)

        db.commit()

        return result

    except Exception as error:
        db.rollback()
        print(f"Graph generation failed: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to generate evidence graph"
        )


@router.get("")
def get_graph(
    case_id: str,
    db: Session = Depends(get_db)
):
    if not case_id or not case_id.strip():
        raise HTTPException(
            status_code=400,
            detail="Case ID is required"
        )

    snapshot = db.query(GraphSnapshot).filter(
        GraphSnapshot.case_id == case_id
    ).first()

    if not snapshot:
        return {"nodes": [], "edges": []}

    try:
        return json.loads(snapshot.graph_data)

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=500,
            detail="Stored graph data is invalid"
        )
