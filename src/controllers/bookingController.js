import BookingService from "../services/bookingService.js";

// =============================
// CREATE BOOKING FOR TABLE
// =============================
export const createBookingForTable = async (req, res) => {
    try {
        const { arrivalTime, estimatedDuration, numberOfGuests } = req.body;
        const tableId = req.params.id;

        // Lấy userId từ token (verifyToken đã gắn req.user)
        const userId = req.user._id;  // <- đây phải có

        const booking = await BookingService.createBooking({
            userId,          // bắt buộc
            tableId,
            arrivalTime,
            estimatedDuration,
            numberOfGuests
        });

        res.status(201).json({
            success: true,
            message: "Booking created successfully",
            data: booking
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};


// =============================
// GET ALL BOOKINGS (staff/admin)
// =============================
export const getAllBookings = async (req, res) => {
    try {
        const bookings = await BookingService.getAllBookings();
        res.status(200).json({ success: true, data: bookings });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// =============================
// GET BOOKINGS BY USER
// =============================
export const getUserBookings = async (req, res) => {
    try {
        const bookings = await BookingService.getBookingsByUser(req.user._id);
        res.status(200).json({ success: true, data: bookings });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// =============================
// GET SINGLE BOOKING
// =============================
export const getBookingById = async (req, res) => {
    try {
        const booking = await BookingService.getBookingById(req.params.id);
        res.status(200).json({ success: true, data: booking });
    } catch (err) {
        res.status(404).json({ success: false, message: err.message });
    }
};

// =============================
// UPDATE BOOKING
// =============================
export const updateBooking = async (req, res) => {
    try {
        const booking = await BookingService.updateBooking(req.params.id, req.body);
        res.status(200).json({
            success: true,
            message: "Booking updated successfully",
            data: booking
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// =============================
// DELETE BOOKING
// =============================
export const deleteBooking = async (req, res) => {
    try {
        const booking = await BookingService.deleteBooking(req.params.id);
        res.status(200).json({
            success: true,
            message: "Booking deleted successfully",
            data: booking
        });
    } catch (err) {
        res.status(404).json({ success: false, message: err.message });
    }
};
