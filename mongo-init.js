// MongoDB initialization script
// This script runs when the MongoDB container starts for the first time

print('Starting MongoDB initialization...');

// Switch to the movie_booking database
db = db.getSiblingDB('movie_booking');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['username', 'email', 'password_hash', 'created_at'],
      properties: {
        username: {
          bsonType: 'string',
          minLength: 3,
          maxLength: 50
        },
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
        },
        password_hash: {
          bsonType: 'string'
        },
        created_at: {
          bsonType: 'date'
        }
      }
    }
  }
});

db.createCollection('movies', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['title', 'description', 'duration_minutes', 'genre', 'release_date'],
      properties: {
        title: {
          bsonType: 'string',
          minLength: 1,
          maxLength: 200
        },
        description: {
          bsonType: 'string',
          minLength: 10,
          maxLength: 1000
        },
        duration_minutes: {
          bsonType: 'int',
          minimum: 1,
          maximum: 600
        },
        genre: {
          bsonType: 'string',
          minLength: 1,
          maxLength: 50
        },
        release_date: {
          bsonType: 'date'
        }
      }
    }
  }
});

db.createCollection('cinemas', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'city'],
      properties: {
        name: {
          bsonType: 'string',
          minLength: 1,
          maxLength: 100
        },
        city: {
          bsonType: 'string',
          minLength: 1,
          maxLength: 100
        }
      }
    }
  }
});

db.createCollection('showtimes', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['movie_id', 'cinema_id', 'showtime', 'available_seats', 'total_seats'],
      properties: {
        movie_id: {
          bsonType: 'string'
        },
        cinema_id: {
          bsonType: 'string'
        },
        showtime: {
          bsonType: 'date'
        },
        available_seats: {
          bsonType: 'int',
          minimum: 0
        },
        total_seats: {
          bsonType: 'int',
          minimum: 1
        }
      }
    }
  }
});

db.createCollection('bookings', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['user_id', 'showtime_id', 'number_of_tickets', 'total_price', 'booking_status', 'created_at'],
      properties: {
        user_id: {
          bsonType: 'string'
        },
        showtime_id: {
          bsonType: 'string'
        },
        number_of_tickets: {
          bsonType: 'int',
          minimum: 1
        },
        total_price: {
          bsonType: 'double',
          minimum: 0
        },
        booking_status: {
          enum: ['confirmed', 'cancelled', 'pending']
        },
        created_at: {
          bsonType: 'date'
        }
      }
    }
  }
});

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });
db.movies.createIndex({ "title": 1 });
db.movies.createIndex({ "genre": 1 });
db.cinemas.createIndex({ "city": 1 });
db.showtimes.createIndex({ "movie_id": 1 });
db.showtimes.createIndex({ "cinema_id": 1 });
db.showtimes.createIndex({ "showtime": 1 });
db.bookings.createIndex({ "user_id": 1 });
db.bookings.createIndex({ "showtime_id": 1 });
db.bookings.createIndex({ "created_at": 1 });

print('MongoDB initialization completed successfully!');
print('Collections created: users, movies, cinemas, showtimes, bookings');
print('Indexes created for optimal performance'); 