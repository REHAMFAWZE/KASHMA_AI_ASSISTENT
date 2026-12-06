
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Conversation, Message
from app.chatbot import get_response


router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)


# =====================================
# Request Schemas
# =====================================

class ChatRequest(BaseModel):
    message: str = Field(min_length=1)
    conversation_id: int | None = None


class RenameRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)


class FavoriteRequest(BaseModel):
    is_favorite: bool


# =====================================
# Helper Function
# =====================================

def get_conversation_or_404(conversation_id: int, db: Session):
    conversation = db.query(Conversation).filter(
        Conversation.id == conversation_id
    ).first()

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    return conversation


# =====================================
# 1. Get All Conversations
# =====================================

@router.get("/conversations")
def get_conversations(
    db: Session = Depends(get_db)
):

    conversations = db.query(Conversation).order_by(
        Conversation.created_at.desc()
    ).all()

    return [
        {
            "id": conversation.id,
            "title": conversation.title,
            "created_at": conversation.created_at.isoformat(),
            "is_favorite": conversation.is_favorite
        }
        for conversation in conversations
    ]


# =====================================
# 2. Rename Conversation
# =====================================

@router.patch("/{conversation_id}/title")
def rename_conversation(
    conversation_id: int,
    request: RenameRequest,
    db: Session = Depends(get_db)
):

    conversation = get_conversation_or_404(
        conversation_id,
        db
    )

    new_title = request.title.strip()

    if not new_title:
        raise HTTPException(
            status_code=400,
            detail="Title cannot be empty"
        )

    conversation.title = new_title

    db.commit()
    db.refresh(conversation)

    return {
        "message": "Conversation renamed successfully",
        "id": conversation.id,
        "title": conversation.title
    }


# =====================================
# 3. Add / Remove Favorite
# =====================================

@router.patch("/{conversation_id}/favorite")
def toggle_favorite(
    conversation_id: int,
    request: FavoriteRequest,
    db: Session = Depends(get_db)
):

    conversation = get_conversation_or_404(
        conversation_id,
        db
    )

    conversation.is_favorite = request.is_favorite

    db.commit()
    db.refresh(conversation)

    return {
        "message": "Favorite status updated successfully",
        "id": conversation.id,
        "is_favorite": conversation.is_favorite
    }


# =====================================
# 4. Get Specific Conversation
# =====================================

@router.get("/{conversation_id}")
def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db)
):

    conversation = get_conversation_or_404(
        conversation_id,
        db
    )

    messages = db.query(Message).filter(
        Message.conversation_id == conversation_id
    ).order_by(Message.id).all()

    return {
        "id": conversation.id,
        "title": conversation.title,
        "created_at": conversation.created_at.isoformat(),
        "is_favorite": conversation.is_favorite,
        "messages": [
            {
                "id": msg.id,
                "role": msg.role,
                "content": msg.content,
                "created_at": msg.created_at.isoformat()
            }
            for msg in messages
        ]
    }


# =====================================
# 5. Delete Conversation
# =====================================

@router.delete("/{conversation_id}")
def delete_conversation(
    conversation_id: int,
    db: Session = Depends(get_db)
):

    conversation = get_conversation_or_404(
        conversation_id,
        db
    )

    try:
        db.query(Message).filter(
            Message.conversation_id == conversation_id
        ).delete(synchronize_session=False)

        db.delete(conversation)
        db.commit()

        return {
            "message": "Conversation deleted successfully",
            "conversation_id": conversation_id
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to delete conversation"
        )


# =====================================
# 6. Send a Message
# =====================================

@router.post("/")
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db)
):

    try:
        conversation_id = request.conversation_id
        user_message = request.message.strip()

        if not user_message:
            raise HTTPException(
                status_code=400,
                detail="Message cannot be empty"
            )

        # Get existing conversation or create a new one
        if conversation_id is not None:

            conversation = db.query(Conversation).filter(
                Conversation.id == conversation_id
            ).first()

            if not conversation:
                raise HTTPException(
                    status_code=404,
                    detail="Conversation not found"
                )

        else:
            conversation = Conversation()

            db.add(conversation)
            db.commit()
            db.refresh(conversation)

        # Automatic Conversation Title
        if conversation.title == "محادثة جديدة":

            conversation.title = (
                user_message[:40] + "..."
                if len(user_message) > 40
                else user_message
            )

            db.commit()

        # Save User Message
        user_msg = Message(
            conversation_id=conversation.id,
            role="user",
            content=user_message
        )

        db.add(user_msg)
        db.commit()

        # Get Conversation History
        history = db.query(Message).filter(
            Message.conversation_id == conversation.id
        ).order_by(Message.id).all()

        messages = [
            {
                "role": msg.role,
                "content": msg.content
            }
            for msg in history
        ]

        # Get AI Response
        answer = get_response(messages)

        # Save Assistant Response
        assistant_msg = Message(
            conversation_id=conversation.id,
            role="assistant",
            content=answer
        )

        db.add(assistant_msg)
        db.commit()

        return {
            "conversation_id": conversation.id,
            "reply": answer
        }

    except HTTPException:
        raise

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Something went wrong while processing your message"
        )
