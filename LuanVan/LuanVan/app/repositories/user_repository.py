from sqlalchemy import func
from sqlalchemy.orm import Session
from app.models.user_model import UserModel, UserLogModel


class UserRepository:
    @staticmethod
    def get_by_username_or_email(db: Session, identifier: str):
        return db.query(UserModel).filter(
            (UserModel.email == identifier) | (UserModel.username == identifier)
        ).first()

    @staticmethod
    def get_by_username(db: Session, username: str):
        return db.query(UserModel).filter(UserModel.username == username).first()

    @staticmethod
    def create_user(db: Session, user_data: dict):
        new_user = UserModel(**user_data)
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        return new_user

    @staticmethod
    def get_all_users(db: Session):
        return db.query(UserModel).all()

    @staticmethod
    def get_users_by_role(db: Session, role: str = "USER"):
        return (
            db.query(UserModel)
            .filter(func.upper(UserModel.role) == role.upper())
            .order_by(UserModel.created_at.desc())
            .all()
        )

    @staticmethod
    def get_last_login_map(db: Session, user_ids: list[int]) -> dict:
        if not user_ids:
            return {}
        rows = (
            db.query(
                UserLogModel.user_id,
                func.max(UserLogModel.created_at).label("last_login"),
            )
            .filter(
                UserLogModel.user_id.in_(user_ids),
                UserLogModel.action == "LOGIN_SUCCESS",
            )
            .group_by(UserLogModel.user_id)
            .all()
        )
        return {row.user_id: row.last_login for row in rows}

    @staticmethod
    def get_user_by_id(db: Session, user_id: int):
        return db.query(UserModel).filter(UserModel.id == user_id).first()

    @staticmethod
    def update_user(db: Session, user: UserModel):
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def delete_user(db: Session, user: UserModel):
        db.delete(user)
        db.commit()

    @staticmethod
    def delete_logs_by_user_id(db: Session, user_id: int):
        db.query(UserLogModel).filter(UserLogModel.user_id == user_id).delete()
        db.commit()

    @staticmethod
    def create_log(db: Session, user_id: int, action: str):
        log = UserLogModel(user_id=user_id, action=action)
        db.add(log)
        db.commit()

    @staticmethod
    def get_logs_by_user_id(db: Session, user_id: int):
        return (
            db.query(UserLogModel)
            .filter(UserLogModel.user_id == user_id)
            .order_by(UserLogModel.created_at.desc())
            .all()
        )