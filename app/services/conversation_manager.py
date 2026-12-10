
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.conversation import Conversation, Message


def create_conversation(
    db: Session,
    title: str = "New conversation"
) -> Conversation:
    conversation = Conversation(title=title)

    db.add(conversation)
    db.commit()
    db.refresh(conversation)

    return conversation


def get_conversations(db: Session) -> list[Conversation]:
    statement = (
        select(Conversation)
        .order_by(Conversation.updated_at.desc())
    )

    return list(db.scalars(statement).all())


def get_conversation(
    db: Session,
    conversation_id: str
) -> Conversation | None:
    statement = (
        select(Conversation)
        .options(selectinload(Conversation.messages))
        .where(Conversation.conversation_id == conversation_id)
    )

    return db.scalars(statement).first()


def add_message(
    db: Session,
    conversation_id: str,
    role: str,
    content: str,
    sources: list[dict] | None = None
) -> Message | None:
    conversation = db.scalars(
        select(Conversation).where(
            Conversation.conversation_id == conversation_id
        )
    ).first()

    if conversation is None:
        return None

    message = Message(
        conversation_id=conversation.id,
        role=role,
        content=content,
        sources=sources
    )

    db.add(message)

    # Use the first user message as the conversation title.
    if role == "user" and conversation.title == "New conversation":
        conversation.title = content.strip()[:60]

    # Update conversation activity timestamp.
    conversation.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(message)

    return message


def delete_conversation(
    db: Session,
    conversation_id: str
) -> bool:
    conversation = db.scalars(
        select(Conversation).where(
            Conversation.conversation_id == conversation_id
        )
    ).first()

    if conversation is None:
        return False

    db.delete(conversation)
    db.commit()

    return True
