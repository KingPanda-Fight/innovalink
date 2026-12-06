"""Pydantic schemas for Proposals (EDT 1.3.4)."""

from datetime import datetime
from pydantic import BaseModel, Field


class ProposalCreateRequest(BaseModel):
    """Payload to submit a solution proposal."""

    challenge_id: int
    title: str = Field(min_length=5, max_length=200)
    summary: str = Field(min_length=20, max_length=5000)
    accepted_ip_terms: bool


class ProposalResponse(BaseModel):
    """Proposal public/authorized representation."""

    id: int
    challenge_id: int
    solver_id: int
    solver_name: str
    title: str
    summary: str
    attachment_path: str | None = None
    status: str
    created_at: datetime
