# models/models.py
# SQLAlchemy ORM models for FastBox database tables

from datetime import datetime
from database.db import db


class Warehouse(db.Model):
    """Represents a warehouse location parsed from JSON input."""
    __tablename__ = 'warehouses'

    id = db.Column(db.String(20), primary_key=True)
    x = db.Column(db.Float, nullable=False)
    y = db.Column(db.Float, nullable=False)
    session_id = db.Column(db.String(36), nullable=False, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {'id': self.id, 'location': [self.x, self.y], 'session_id': self.session_id}


class Agent(db.Model):
    """Represents a delivery agent with a starting location."""
    __tablename__ = 'agents'

    id = db.Column(db.String(20), primary_key=True)
    x = db.Column(db.Float, nullable=False)
    y = db.Column(db.Float, nullable=False)
    session_id = db.Column(db.String(36), nullable=False, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {'id': self.id, 'location': [self.x, self.y], 'session_id': self.session_id}


class Package(db.Model):
    """Represents a package to be delivered from a warehouse to a destination."""
    __tablename__ = 'packages'

    id = db.Column(db.String(20), primary_key=True)
    warehouse_id = db.Column(db.String(20), nullable=False)
    dest_x = db.Column(db.Float, nullable=False)
    dest_y = db.Column(db.Float, nullable=False)
    session_id = db.Column(db.String(36), nullable=False, primary_key=True)
    assigned_agent = db.Column(db.String(20))
    status = db.Column(db.String(20), default='pending')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'warehouse_id': self.warehouse_id,
            'destination': [self.dest_x, self.dest_y],
            'assigned_agent': self.assigned_agent,
            'status': self.status,
            'session_id': self.session_id
        }


class Delivery(db.Model):
    """Stores the result of a single package delivery."""
    __tablename__ = 'deliveries'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    session_id = db.Column(db.String(36), nullable=False)
    package_id = db.Column(db.String(20), nullable=False)
    agent_id = db.Column(db.String(20), nullable=False)
    warehouse_id = db.Column(db.String(20), nullable=False)
    pickup_distance = db.Column(db.Float, nullable=False)
    delivery_distance = db.Column(db.Float, nullable=False)
    total_distance = db.Column(db.Float, nullable=False)
    delay_seconds = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'package_id': self.package_id,
            'agent_id': self.agent_id,
            'warehouse_id': self.warehouse_id,
            'pickup_distance': round(self.pickup_distance, 2),
            'delivery_distance': round(self.delivery_distance, 2),
            'total_distance': round(self.total_distance, 2),
            'delay_seconds': self.delay_seconds
        }


class Report(db.Model):
    """Stores a summary report for a simulation session."""
    __tablename__ = 'reports'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    session_id = db.Column(db.String(36), nullable=False, unique=True)
    filename = db.Column(db.String(255))
    total_packages = db.Column(db.Integer, default=0)
    total_delivered = db.Column(db.Integer, default=0)
    best_agent = db.Column(db.String(20))
    report_data = db.Column(db.JSON)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'session_id': self.session_id,
            'filename': self.filename,
            'total_packages': self.total_packages,
            'total_delivered': self.total_delivered,
            'best_agent': self.best_agent,
            'report_data': self.report_data,
            'created_at': self.created_at.isoformat()
        }
