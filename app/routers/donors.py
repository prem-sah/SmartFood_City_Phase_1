
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, Donor, FoodDonation, Receiver, Volunteer
from app.schemas import DonorCreate, DonorUpdate, DonorResponse

router = APIRouter(prefix="/donors", tags=["Donors"])


# CREATE DONOR
@router.post("/", response_model=DonorResponse)
def create_donor(donor_data: DonorCreate, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        User.email == donor_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    user = User(
        name=donor_data.name,
        email=donor_data.email,
        phone=donor_data.phone,
        role="donor"
    )

    try:
        db.add(user)
        db.flush()

        donor = Donor(
            user_id=user.id,
            organization_name=donor_data.organization_name,
            organization_type=donor_data.organization_type,
            address=donor_data.address,
            latitude=donor_data.latitude,
            longitude=donor_data.longitude
        )

        db.add(donor)
        db.commit()
        db.refresh(donor)

        return donor

    except Exception:
        db.rollback()
        raise


# GET ALL DONORS
@router.get("/", response_model=list[DonorResponse])
def get_donors(db: Session = Depends(get_db)):
    return db.query(Donor).all()


# GET DONOR BY ID
@router.get("/{donor_id}", response_model=DonorResponse)
def get_donor(donor_id: int, db: Session = Depends(get_db)):

    donor = db.query(Donor).filter(
        Donor.id == donor_id
    ).first()

    if not donor:
        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    return donor


# UPDATE DONOR
@router.put("/{donor_id}", response_model=DonorResponse)
def update_donor(
    donor_id: int,
    donor_data: DonorUpdate,
    db: Session = Depends(get_db)
):

    donor = db.query(Donor).filter(
        Donor.id == donor_id
    ).first()

    if not donor:
        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    user = db.query(User).filter(
        User.id == donor.user_id
    ).first()

    update_data = donor_data.dict(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update information provided"
        )

    # Validate required database fields
    required_fields = ["organization_name", "organization_type"]

    for field in required_fields:
        if field in update_data and update_data[field] is None:
            raise HTTPException(
                status_code=400,
                detail=f"{field} cannot be empty"
            )

    # Update linked user information
    if "email" in update_data and update_data["email"] is not None:

        existing_user = db.query(User).filter(
            User.email == update_data["email"],
            User.id != donor.user_id
        ).first()

        if existing_user:
            raise HTTPException(
                status_code=400,
                detail="Email already registered"
            )

    try:
        user_fields = ["name", "email", "phone"]
        donor_fields = [
            "organization_name",
            "organization_type",
            "address",
            "latitude",
            "longitude"
        ]

        for field in user_fields:
            if field in update_data:
                if user is None:
                    raise HTTPException(
                        status_code=404,
                        detail="Donor user not found"
                    )
                setattr(user, field, update_data[field])

        for field in donor_fields:
            if field in update_data:
                setattr(donor, field, update_data[field])

        db.commit()
        db.refresh(donor)

        return donor

    except Exception:
        db.rollback()
        raise


# DELETE DONOR
@router.delete("/{donor_id}")
def delete_donor(donor_id: int, db: Session = Depends(get_db)):

    donor = db.query(Donor).filter(
        Donor.id == donor_id
    ).first()

    if not donor:
        raise HTTPException(
            status_code=404,
            detail="Donor not found"
        )

    # Prevent deleting a donor who has food donation records
    existing_donation = db.query(FoodDonation).filter(
        FoodDonation.donor_id == donor_id
    ).first()

    if existing_donation:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete donor because food donations are linked to this donor."
        )

    try:
        user = db.query(User).filter(
            User.id == donor.user_id
        ).first()

        db.delete(donor)
        db.flush()

        # Keep the user if another role record uses this account
        other_receiver = db.query(Receiver).filter(
            Receiver.user_id == donor.user_id
        ).first()

        other_volunteer = db.query(Volunteer).filter(
            Volunteer.user_id == donor.user_id
        ).first()

        if user and not other_receiver and not other_volunteer:
            db.delete(user)

        db.commit()

        return {
            "message": "Donor deleted successfully",
            "donor_id": donor_id
        }

    except Exception:
        db.rollback()
        raise
