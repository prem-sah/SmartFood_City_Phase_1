
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models import (
    Donor,
    Receiver,
    Volunteer,
    FoodDonation,
    FoodAssignment,
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


def get_impact_totals(db: Session):
    """
    Calculate donated food separately from food
    that has been successfully redistributed.
    """

    # All completed assignments, with duplicate donation
    # IDs removed so a donation is not counted twice.
    completed_donation_ids = (
        db.query(FoodAssignment.donation_id)
        .filter(FoodAssignment.status == "completed")
        .distinct()
        .subquery()
    )

    # Total quantity and meals from all donations.
    donated_kg = (
        db.query(func.coalesce(func.sum(FoodDonation.quantity_kg), 0))
        .scalar()
    )

    meals_available = (
        db.query(
            func.coalesce(func.sum(FoodDonation.estimated_meals), 0)
        )
        .scalar()
    )

    # Quantity and meals from donations with completed deliveries.
    saved_kg = (
        db.query(func.coalesce(func.sum(FoodDonation.quantity_kg), 0))
        .filter(
            FoodDonation.id.in_(
                db.query(completed_donation_ids.c.donation_id)
            )
        )
        .scalar()
    )

    meals_distributed = (
        db.query(
            func.coalesce(func.sum(FoodDonation.estimated_meals), 0)
        )
        .filter(
            FoodDonation.id.in_(
                db.query(completed_donation_ids.c.donation_id)
            )
        )
        .scalar()
    )

    return {
        "food_donated_kg": round(float(donated_kg or 0), 2),
        "food_saved_kg": round(float(saved_kg or 0), 2),
        "meals_available": int(meals_available or 0),
        "meals_distributed": int(meals_distributed or 0),
    }


@router.get("/summary")
def dashboard_summary(db: Session = Depends(get_db)):

    total_donors = db.query(Donor).count()

    total_receivers = db.query(Receiver).count()

    approved_receivers = (
        db.query(Receiver)
        .filter(Receiver.verification_status == "approved")
        .count()
    )

    total_volunteers = db.query(Volunteer).count()

    available_volunteers = (
        db.query(Volunteer)
        .filter(Volunteer.availability == "available")
        .count()
    )

    total_donations = db.query(FoodDonation).count()

    available_donations = (
        db.query(FoodDonation)
        .filter(FoodDonation.status == "available")
        .count()
    )

    approved_donations = (
        db.query(FoodDonation)
        .filter(FoodDonation.safety_status == "approved")
        .count()
    )

    total_assignments = db.query(FoodAssignment).count()

    completed_deliveries = (
        db.query(FoodAssignment)
        .filter(FoodAssignment.status == "completed")
        .count()
    )

    active_deliveries = (
        db.query(FoodAssignment)
        .filter(
            FoodAssignment.status.in_(
                ["assigned", "picked_up", "in_transit"]
            )
        )
        .count()
    )

    impact = get_impact_totals(db)

    return {
        "donors": {
            "total": total_donors
        },
        "receivers": {
            "total": total_receivers,
            "approved": approved_receivers
        },
        "volunteers": {
            "total": total_volunteers,
            "available": available_volunteers
        },
        "food_donations": {
            "total": total_donations,
            "available": available_donations,
            "safety_approved": approved_donations
        },
        "deliveries": {
            "total_assignments": total_assignments,
            "active": active_deliveries,
            "completed": completed_deliveries
        },
        "impact": impact
    }


@router.get("/donations")
def dashboard_donations(db: Session = Depends(get_db)):

    donations = (
        db.query(
            FoodDonation,
            Donor.organization_name
        )
        .outerjoin(
            Donor,
            Donor.id == FoodDonation.donor_id
        )
        .order_by(FoodDonation.created_at.desc())
        .all()
    )

    result = []

    for donation, donor_name in donations:
        result.append({
            "id": donation.id,
            "food_name": donation.food_name,
            "food_type": donation.food_type,
            "quantity_kg": donation.quantity_kg,
            "estimated_meals": donation.estimated_meals,
            "safety_status": donation.safety_status,
            "status": donation.status,
            "available_until": donation.available_until,
            "donor_name": donor_name or "Unknown Donor"
        })

    return result


@router.get("/deliveries")
def dashboard_deliveries(db: Session = Depends(get_db)):

    assignments = (
        db.query(FoodAssignment)
        .order_by(FoodAssignment.id.desc())
        .all()
    )

    return [
        {
            "id": assignment.id,
            "donation_id": assignment.donation_id,
            "receiver_id": assignment.receiver_id,
            "volunteer_id": assignment.volunteer_id,
            "status": assignment.status,
            "pickup_time": assignment.pickup_time,
            "delivery_time": assignment.delivery_time
        }
        for assignment in assignments
    ]


@router.get("/impact")
def dashboard_impact(db: Session = Depends(get_db)):

    impact = get_impact_totals(db)

    completed_deliveries = (
        db.query(FoodAssignment)
        .filter(FoodAssignment.status == "completed")
        .count()
    )

    return {
        **impact,
        "completed_deliveries": completed_deliveries
    }
