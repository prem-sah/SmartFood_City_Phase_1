
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    FoodAssignment,
    FoodDonation,
    Donor,
    Receiver,
    Volunteer,
    User
)
from app.schemas import (
    FoodAssignmentCreate,
    FoodAssignmentResponse,
    FoodAssignmentDetailResponse
)

router = APIRouter(
    prefix="/assignments",
    tags=["Food Assignments"]
)


# Helper to fetch assignment details with related names
def get_assignment_details(db: Session, assignment_id=None):
    query = (
        db.query(
            FoodAssignment,
            FoodDonation.food_name,
            FoodDonation.food_type,
            FoodDonation.quantity_kg,
            FoodDonation.estimated_meals,
            Donor.organization_name.label("donor_organization"),
            Receiver.organization_name.label("receiver_organization"),
            User.name.label("volunteer_name")
        )
        .join(
            FoodDonation,
            FoodAssignment.donation_id == FoodDonation.id
        )
        .join(
            Donor,
            FoodDonation.donor_id == Donor.id
        )
        .join(
            Receiver,
            FoodAssignment.receiver_id == Receiver.id
        )
        .join(
            Volunteer,
            FoodAssignment.volunteer_id == Volunteer.id
        )
        .join(
            User,
            Volunteer.user_id == User.id
        )
    )

    if assignment_id is not None:
        query = query.filter(FoodAssignment.id == assignment_id)

    return query.all()


def format_assignment(row):
    (
        assignment,
        food_name,
        food_type,
        quantity_kg,
        estimated_meals,
        donor_organization,
        receiver_organization,
        volunteer_name
    ) = row

    return FoodAssignmentDetailResponse(
        id=assignment.id,
        donation_id=assignment.donation_id,
        receiver_id=assignment.receiver_id,
        volunteer_id=assignment.volunteer_id,
        status=assignment.status,
        pickup_time=assignment.pickup_time,
        delivery_time=assignment.delivery_time,
        created_at=assignment.created_at,
        food_name=food_name,
        food_type=food_type,
        quantity_kg=quantity_kg,
        estimated_meals=estimated_meals,
        donor_organization=donor_organization,
        receiver_organization=receiver_organization,
        volunteer_name=volunteer_name
    )


@router.post(
    "/",
    response_model=FoodAssignmentResponse
)
def create_assignment(
    assignment_data: FoodAssignmentCreate,
    db: Session = Depends(get_db)
):
    donation = (
        db.query(FoodDonation)
        .filter(FoodDonation.id == assignment_data.donation_id)
        .first()
    )

    if not donation:
        raise HTTPException(
            status_code=404,
            detail="Food donation not found"
        )

    if donation.safety_status != "approved":
        raise HTTPException(
            status_code=400,
            detail="Food donation must be safety approved"
        )

    receiver = (
        db.query(Receiver)
        .filter(Receiver.id == assignment_data.receiver_id)
        .first()
    )

    if not receiver:
        raise HTTPException(
            status_code=404,
            detail="Receiver not found"
        )

    if receiver.verification_status != "approved":
        raise HTTPException(
            status_code=400,
            detail="Receiver must be approved before assignment"
        )

    volunteer = (
        db.query(Volunteer)
        .filter(Volunteer.id == assignment_data.volunteer_id)
        .first()
    )

    if not volunteer:
        raise HTTPException(
            status_code=404,
            detail="Volunteer not found"
        )

    if volunteer.availability != "available":
        raise HTTPException(
            status_code=400,
            detail="Volunteer is not available"
        )

    existing_assignment = (
        db.query(FoodAssignment)
        .filter(
            FoodAssignment.donation_id == assignment_data.donation_id
        )
        .first()
    )

    if existing_assignment:
        raise HTTPException(
            status_code=400,
            detail="This food donation is already assigned"
        )

    assignment = FoodAssignment(
        donation_id=assignment_data.donation_id,
        receiver_id=assignment_data.receiver_id,
        volunteer_id=assignment_data.volunteer_id,
        status="assigned"
    )

    db.add(assignment)
    volunteer.availability = "busy"

    db.commit()
    db.refresh(assignment)

    return assignment


# Get all assignments with complete details
@router.get(
    "/",
    response_model=list[FoodAssignmentDetailResponse]
)
def get_assignments(
    db: Session = Depends(get_db)
):
    rows = get_assignment_details(db)

    return [
        format_assignment(row)
        for row in rows
    ]


# Get one assignment with complete details
@router.get(
    "/{assignment_id}",
    response_model=FoodAssignmentDetailResponse
)
def get_assignment(
    assignment_id: int,
    db: Session = Depends(get_db)
):
    rows = get_assignment_details(db, assignment_id)

    if not rows:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found"
        )

    return format_assignment(rows[0])


# Update assignment delivery status
@router.patch(
    "/{assignment_id}/status",
    response_model=FoodAssignmentResponse
)
def update_assignment_status(
    assignment_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    assignment = (
        db.query(FoodAssignment)
        .filter(FoodAssignment.id == assignment_id)
        .first()
    )

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found"
        )

    allowed_statuses = [
        "assigned",
        "picked_up",
        "in_transit",
        "delivered",
        "completed",
        "cancelled"
    ]

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status. Use one of: {allowed_statuses}"
        )

    assignment.status = status

    if status == "picked_up":
        assignment.pickup_time = datetime.utcnow()

    if status in ["delivered", "completed"]:
        assignment.delivery_time = datetime.utcnow()

    if status in ["completed", "cancelled"]:
        volunteer = (
            db.query(Volunteer)
            .filter(
                Volunteer.id == assignment.volunteer_id
            )
            .first()
        )

        if volunteer:
            volunteer.availability = "available"

    db.commit()
    db.refresh(assignment)

    return assignment
