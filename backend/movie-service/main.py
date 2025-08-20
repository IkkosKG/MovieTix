from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from datetime import datetime
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
import uuid

load_dotenv()

app = FastAPI(title="Movie Service", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
mongo_client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"))
db = mongo_client.movie_booking
movies_collection = db.movies
cinemas_collection = db.cinemas
showtimes_collection = db.showtimes

# Pydantic models
class Movie(BaseModel):
    id: str
    title: str
    description: str
    duration_minutes: int
    genre: str
    release_date: datetime

class Cinema(BaseModel):
    id: str
    name: str
    city: str

class Showtime(BaseModel):
    id: str
    movie_id: str
    cinema_id: str
    showtime: datetime
    available_seats: int
    total_seats: int

class ShowtimeWithDetails(BaseModel):
    id: str
    movie: Movie
    cinema: Cinema
    showtime: datetime
    available_seats: int
    total_seats: int

# API endpoints
@app.get("/movies", response_model=List[Movie])
async def get_movies():
    movies = list(movies_collection.find())
    return [Movie(
        id=movie["_id"],
        title=movie["title"],
        description=movie["description"],
        duration_minutes=movie["duration_minutes"],
        genre=movie["genre"],
        release_date=movie["release_date"]
    ) for movie in movies]

@app.get("/movies/{movie_id}", response_model=Movie)
async def get_movie(movie_id: str):
    movie = movies_collection.find_one({"_id": movie_id})
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    return Movie(
        id=movie["_id"],
        title=movie["title"],
        description=movie["description"],
        duration_minutes=movie["duration_minutes"],
        genre=movie["genre"],
        release_date=movie["release_date"]
    )

@app.get("/cinemas", response_model=List[Cinema])
async def get_cinemas():
    cinemas = list(cinemas_collection.find())
    return [Cinema(
        id=cinema["_id"],
        name=cinema["name"],
        city=cinema["city"]
    ) for cinema in cinemas]

@app.get("/showtimes", response_model=List[Showtime])
async def get_showtimes(
    movie_id: Optional[str] = Query(None, description="Filter by movie ID"),
    cinema_id: Optional[str] = Query(None, description="Filter by cinema ID")
):
    filter_query = {}
    if movie_id:
        filter_query["movie_id"] = movie_id
    if cinema_id:
        filter_query["cinema_id"] = cinema_id
    
    showtimes = list(showtimes_collection.find(filter_query))
    return [Showtime(
        id=showtime["_id"],
        movie_id=showtime["movie_id"],
        cinema_id=showtime["cinema_id"],
        showtime=showtime["showtime"],
        available_seats=showtime["available_seats"],
        total_seats=showtime["total_seats"]
    ) for showtime in showtimes]

@app.get("/showtimes/{showtime_id}")
async def get_showtime(showtime_id: str):
    showtime = showtimes_collection.find_one({"_id": showtime_id})
    if not showtime:
        raise HTTPException(status_code=404, detail="Showtime not found")
    
    return Showtime(
        id=showtime["_id"],
        movie_id=showtime["movie_id"],
        cinema_id=showtime["cinema_id"],
        showtime=showtime["showtime"],
        available_seats=showtime["available_seats"],
        total_seats=showtime["total_seats"]
    )

@app.get("/showtimes/{showtime_id}/seats")
async def get_showtime_seats(showtime_id: str):
    showtime = showtimes_collection.find_one({"_id": showtime_id})
    if not showtime:
        raise HTTPException(status_code=404, detail="Showtime not found")
    
    return {
        "showtime_id": showtime_id,
        "available_seats": showtime["available_seats"],
        "total_seats": showtime["total_seats"],
        "booked_seats": showtime["total_seats"] - showtime["available_seats"]
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "movie-service"}

# Seed data for development
@app.get("/seed")
@app.post("/seed")
async def seed_data():
    try:
        # Check if data already exists
        existing_movies = movies_collection.count_documents({})
        existing_cinemas = cinemas_collection.count_documents({})
        existing_showtimes = showtimes_collection.count_documents({})
        
        if existing_movies > 0 or existing_cinemas > 0 or existing_showtimes > 0:
            return {"message": "Data already exists. Use /clear to remove existing data first."}
        
        # Seed movies with fixed IDs
        movies_data = [
            {
                "_id": "movie_matrix_001",
                "title": "The Matrix",
                "description": "A computer programmer discovers a mysterious world.",
                "duration_minutes": 136,
                "genre": "Sci-Fi",
                "release_date": datetime(1999, 3, 31)
            },
            {
                "_id": "movie_inception_002",
                "title": "Inception",
                "description": "A thief who steals corporate secrets through dream-sharing technology.",
                "duration_minutes": 148,
                "genre": "Sci-Fi",
                "release_date": datetime(2010, 7, 16)
            },
            {
                "_id": "movie_dark_knight_003",
                "title": "The Dark Knight",
                "description": "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham.",
                "duration_minutes": 152,
                "genre": "Action",
                "release_date": datetime(2008, 7, 18)
            }
        ]
        
        # Seed cinemas with fixed IDs
        cinemas_data = [
            {
                "_id": "cinema_downtown_001",
                "name": "Cineplex Downtown",
                "city": "New York"
            },
            {
                "_id": "cinema_amc_002",
                "name": "AMC Theater",
                "city": "Los Angeles"
            },
            {
                "_id": "cinema_multiplex_003",
                "name": "Multiplex Cinema",
                "city": "Chicago"
            }
        ]
        
        # Insert movies
        movies_collection.insert_many(movies_data)
        
        # Insert cinemas
        cinemas_collection.insert_many(cinemas_data)
        
        # Create showtimes with fixed IDs
        showtimes_data = []
        showtime_id_counter = 1
        
        for movie in movies_data:
            for cinema in cinemas_data:
                showtime_data = {
                    "_id": f"showtime_{showtime_id_counter:03d}",
                    "movie_id": movie["_id"],
                    "cinema_id": cinema["_id"],
                    "showtime": datetime(2024, 12, 25, 19, 0),  # Christmas evening
                    "available_seats": 100,
                    "total_seats": 100
                }
                showtimes_data.append(showtime_data)
                showtime_id_counter += 1
        
        showtimes_collection.insert_many(showtimes_data)
        
        return {"message": "Data seeded successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to seed data: {str(e)}")

# Clear all data
@app.delete("/clear")
@app.get("/clear")
async def clear_data():
    try:
        movies_collection.delete_many({})
        cinemas_collection.delete_many({})
        showtimes_collection.delete_many({})
        return {"message": "All data cleared successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to clear data: {str(e)}")

# Reset database with fresh data
@app.post("/reset")
async def reset_data():
    try:
        # Clear existing data
        movies_collection.delete_many({})
        cinemas_collection.delete_many({})
        showtimes_collection.delete_many({})
        
        # Call seed function
        return await seed_data()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to reset data: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002) 