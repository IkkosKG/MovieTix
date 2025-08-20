from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError
from datetime import datetime
from pydantic import BaseModel
from typing import Optional
import os
from dotenv import load_dotenv
import uuid
import requests

load_dotenv()

app = FastAPI(title="Booking Service", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# JWT token bearer
security = HTTPBearer()

# MongoDB connection
mongo_client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"))
db = mongo_client.movie_booking
bookings_collection = db.bookings
showtimes_collection = db.showtimes

# Service URLs
USER_SERVICE_URL = os.getenv("USER_SERVICE_URL", "http://user-service:8001")
MOVIE_SERVICE_URL = os.getenv("MOVIE_SERVICE_URL", "http://movie-service:8002")

# Pydantic models
class BookingCreate(BaseModel):
    showtime_id: str
    number_of_tickets: int

class BookingResponse(BaseModel):
    id: str
    user_id: str
    showtime_id: str
    number_of_tickets: int
    total_price: float
    booking_status: str
    created_at: datetime

class BookingCancel(BaseModel):
    booking_id: str

# Utility functions
async def get_current_user_id(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        response = requests.get(
            f"{USER_SERVICE_URL}/users/me",
            headers={"Authorization": f"Bearer {credentials.credentials}"}
        )
        if response.status_code == 200:
            user_data = response.json()
            return user_data["id"]
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials"
            )
    except requests.RequestException:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="User service unavailable"
        )

async def get_showtime_details(showtime_id: str):
    try:
        response = requests.get(f"{MOVIE_SERVICE_URL}/showtimes/{showtime_id}/seats")
        if response.status_code == 200:
            return response.json()
        else:
            raise HTTPException(status_code=404, detail="Showtime not found")
    except requests.RequestException:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Movie service unavailable"
        )

def calculate_price(number_of_tickets: int) -> float:
    # Simple pricing: $12 per ticket
    return number_of_tickets * 12.0

# API endpoints
@app.post("/bookings", response_model=BookingResponse, status_code=201)
async def create_booking(
    booking: BookingCreate,
    current_user_id: str = Depends(get_current_user_id)
):
    print(f"DEBUG: Starting booking creation for showtime {booking.showtime_id}")
    print(f"DEBUG: User ID: {current_user_id}")
    
    try:
        # Get showtime details
        showtime_details = await get_showtime_details(booking.showtime_id)
        
        # Check seat availability
        if showtime_details["available_seats"] < booking.number_of_tickets:
            raise HTTPException(
                status_code=400,
                detail=f"Only {showtime_details['available_seats']} seats available"
            )
        
        # Create booking
        booking_id = str(uuid.uuid4())
        total_price = calculate_price(booking.number_of_tickets)
        
        booking_doc = {
            "_id": booking_id,
            "user_id": current_user_id,
            "showtime_id": booking.showtime_id,
            "number_of_tickets": booking.number_of_tickets,
            "total_price": total_price,
            "booking_status": "confirmed",
            "created_at": datetime.now()
        }
        
        # Insert booking
        bookings_collection.insert_one(booking_doc)
        
        # Update available seats
        showtimes_collection.update_one(
            {"_id": booking.showtime_id},
            {"$inc": {"available_seats": -booking.number_of_tickets}}
        )
        
        return BookingResponse(
            id=booking_id,
            user_id=current_user_id,
            showtime_id=booking.showtime_id,
            number_of_tickets=booking.number_of_tickets,
            total_price=total_price,
            booking_status="confirmed",
            created_at=booking_doc["created_at"]
        )
        
    except Exception as e:
        print(f"ERROR: Exception in create_booking: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Booking failed: {str(e)}")

@app.get("/bookings/{booking_id}", response_model=BookingResponse)
async def get_booking(
    booking_id: str,
    current_user_id: str = Depends(get_current_user_id)
):
    booking = bookings_collection.find_one({"_id": booking_id})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Check if user owns this booking
    if booking["user_id"] != current_user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return BookingResponse(
        id=booking["_id"],
        user_id=booking["user_id"],
        showtime_id=booking["showtime_id"],
        number_of_tickets=booking["number_of_tickets"],
        total_price=booking["total_price"],
        booking_status=booking["booking_status"],
        created_at=booking["created_at"]
    )

@app.put("/bookings/{booking_id}/cancel")
async def cancel_booking(
    booking_id: str,
    current_user_id: str = Depends(get_current_user_id)
):
    try:
        # Find the booking
        booking = bookings_collection.find_one({"_id": booking_id})
        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")
        
        # Check if user owns this booking
        if booking["user_id"] != current_user_id:
            raise HTTPException(status_code=403, detail="Access denied")
        
        # Check if booking can be cancelled
        if booking["booking_status"] != "confirmed":
            raise HTTPException(
                status_code=400,
                detail="Only confirmed bookings can be cancelled"
            )
        
        # Update booking status
        bookings_collection.update_one(
            {"_id": booking_id},
            {"$set": {"booking_status": "cancelled"}}
        )
        
        # Restore available seats
        showtimes_collection.update_one(
            {"_id": booking["showtime_id"]},
            {"$inc": {"available_seats": booking["number_of_tickets"]}}
        )
        
        return {"message": "Booking cancelled successfully"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cancellation failed: {str(e)}")

@app.get("/bookings", response_model=list[BookingResponse])
async def get_user_bookings(current_user_id: str = Depends(get_current_user_id)):
    bookings = list(bookings_collection.find({"user_id": current_user_id}))
    return [BookingResponse(
        id=booking["_id"],
        user_id=booking["user_id"],
        showtime_id=booking["showtime_id"],
        number_of_tickets=booking["number_of_tickets"],
        total_price=booking["total_price"],
        booking_status=booking["booking_status"],
        created_at=booking["created_at"]
    ) for booking in bookings]

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "booking-service"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003) 