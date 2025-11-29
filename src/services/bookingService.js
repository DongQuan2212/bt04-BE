import Booking from "../models/Booking.js";

class BookingService {

    // =============================
    // CREATE BOOKING
    // =============================
    static async createBooking({ userId, tableId, arrivalTime, estimatedDuration, numberOfGuests }) {
        const start = new Date(arrivalTime);
        const end = new Date(start.getTime() + estimatedDuration * 60000);

        // Kiểm tra table đã có booking trùng giờ chưa
        const conflict = await Booking.findOne({
            table: tableId,
            status: { $nin: ["cancelled", "no_show"] },
            arrivalTime: { $lt: end },
            $expr: {
                $gt: [
                    { $add: ["$arrivalTime", { $multiply: ["$estimatedDuration", 60000] }] },
                    start
                ]
            }
        });

        if (conflict) {
            throw new Error("Bàn đã được đặt trong khung giờ này");
        }

        const booking = await Booking.create({
            user: userId,
            table: tableId,
            arrivalTime: start,
            estimatedDuration,
            numberOfGuests,
            status: "pending",
            paymentStatus: "unpaid"
        });

        return booking;
    }

    // =============================
    // GET ALL BOOKINGS
    // =============================
    static async getAllBookings(filter = {}) {
        return await Booking.find(filter)
            .populate("user", "name email")
            .populate("table", "tableNumber capacity location")
            .sort({ arrivalTime: 1 });
    }

    // =============================
    // GET SINGLE BOOKING
    // =============================
    static async getBookingById(id) {
        const booking = await Booking.findById(id)
            .populate("user", "name email")
            .populate("table", "tableNumber capacity location");
        if (!booking) throw new Error("Booking not found");
        return booking;
    }

    // =============================
    // UPDATE BOOKING
    // =============================
    static async updateBooking(id, data) {
        const booking = await Booking.findByIdAndUpdate(id, data, { new: true, runValidators: true });
        if (!booking) throw new Error("Booking not found");
        return booking;
    }

    // =============================
    // DELETE BOOKING
    // =============================
    static async deleteBooking(id) {
        const booking = await Booking.findByIdAndDelete(id);
        if (!booking) throw new Error("Booking not found");
        return booking;
    }

    // =============================
    // GET BOOKINGS BY USER
    // =============================
    static async getBookingsByUser(userId) {
        return await Booking.find({ user: userId })
            .populate("table", "tableNumber capacity location")
            .sort({ arrivalTime: 1 });
    }

}

export default BookingService;
