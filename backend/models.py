from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="user")

class GenerationLog(Base):
    __tablename__ = "generation_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    course_name = Column(String, index=True)
    domain = Column(String, index=True)
    projects_count = Column(Integer)
    status = Column(String) # 'Completed', 'Failed', 'Cancelled'
    processing_time = Column(Float)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    tokens_consumed = Column(Integer, default=0)
