import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Booking {
  id: string;
  roomId: string;
  userId: string;
  startDate: string;
  endDate: string;
  guestCount: {
    adults: number;
    children: number;
    infants: number;
    pets: number;
  };
  totalAmount: number;
  roomData: {
    title: string;
    location: string;
    image: string;
    price: number;
  };
  bookingDate: string;
  status: 'confirmed' | 'pending' | 'cancelled';
}

interface BookingsState {
  bookings: Booking[];
}

// Load bookings from localStorage
const loadBookingsFromStorage = (): Booking[] => {
  try {
    const storedBookings = localStorage.getItem('airbnb_bookings');
    return storedBookings ? JSON.parse(storedBookings) : [];
  } catch {
    return [];
  }
};

// Save bookings to localStorage
const saveBookingsToStorage = (bookings: Booking[]) => {
  try {
    localStorage.setItem('airbnb_bookings', JSON.stringify(bookings));
  } catch {
    // Silent fail if localStorage is not available
  }
};

const initialState: BookingsState = {
  bookings: loadBookingsFromStorage(),
};

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    addBooking: (state, action: PayloadAction<Booking>) => {
      state.bookings.push(action.payload);
      saveBookingsToStorage(state.bookings);
    },
    removeBooking: (state, action: PayloadAction<string>) => {
      state.bookings = state.bookings.filter(booking => booking.id !== action.payload);
      saveBookingsToStorage(state.bookings);
    },
    updateBookingStatus: (state, action: PayloadAction<{ id: string; status: Booking['status'] }>) => {
      const booking = state.bookings.find(booking => booking.id === action.payload.id);
      if (booking) {
        booking.status = action.payload.status;
        saveBookingsToStorage(state.bookings);
      }
    },
    clearAllBookings: (state) => {
      state.bookings = [];
      saveBookingsToStorage(state.bookings);
    },
  },
});

export const { addBooking, removeBooking, updateBookingStatus, clearAllBookings } = bookingsSlice.actions;
export default bookingsSlice.reducer;