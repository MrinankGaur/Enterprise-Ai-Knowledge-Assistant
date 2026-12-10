
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.postgres import get_db
from app.schemas.conversation import (
    ConversationCreate,
    ConversationResponse,
    ConversationDetail,
    MessageCreate,
    MessageResponse,
)
from app.services.conversation_manager import (
    create_conversation,
    get_conversations,
    get_conversation,
    add_message,
    delete_conversation,
)

router = APIRouter(
    prefix="/conversations",
    tags=["Conversations"]
)


@router.post(
    "/",
    response_model=ConversationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_new_conversation(
    request: ConversationCreate,
    db: Session = Depends(get_db)
):
    return create_conversation(db, request.title)


@router.get(
    "/",
    response_model=list[ConversationResponse]
)
def list_conversations(
    db: Session = Depends(get_db)
):
    return get_conversations(db)


@router.get(
    "/{conversation_id}",
    response_model=ConversationDetail
)
def get_conversation_details(
    conversation_id: str,
    db: Session = Depends(get_db)
):
    conversation = get_conversation(db, conversation_id)

    if conversation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    return conversation


@router.post(
    "/{conversation_id}/messages",
    response_model=MessageResponse,
    status_code=status.HTTP_201_CREATED
)
def create_message(
    conversation_id: str,
    request: MessageCreate,
    db: Session = Depends(get_db)
):
    message = add_message(
        db=db,
        conversation_id=conversation_id,
        role=request.role,
        content=request.content,
        sources=request.sources
    )

    if message is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    return message


@router.delete(
    "/{conversation_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def remove_conversation(
    conversation_id: str,
    db: Session = Depends(get_db)
):
    deleted = delete_conversation(db, conversation_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    return None
