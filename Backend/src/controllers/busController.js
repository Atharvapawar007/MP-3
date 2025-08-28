import { Driver, Bus } from '../models/index.js';
import { Op } from 'sequelize';
console.log('[busController] Module loaded');

export const getBuses = async (req, res) => {
    try {
        console.log('[busController.getBuses] Fetching all buses');
        // Get all buses with their associated drivers
        const buses = await Bus.findAll({
            include: [{
                model: Driver,
                as: 'driver',
                required: false
            }]
        });
        console.log('[busController.getBuses] Found buses:', buses.length);

        // Transform each bus into the expected format
        const transformedBuses = buses.map(bus => {
            console.log('[busController.getBuses] Processing bus:', bus.busNumber);
            return {
                id: bus.busNumber,
                _id: bus.busNumber,
                plateNumber: bus.numberPlate,
                busNumber: bus.busNumber,
                driverId: bus.driverNumber,
                driverName: bus.driver ? bus.driver.name : 'Unassigned',
                driverContact: bus.driver ? bus.driver.contact : '',
                isActive: bus.isActive,
                currentLatitude: bus.currentLatitude,
                currentLongitude: bus.currentLongitude,
                lastLocationUpdate: bus.lastLocationUpdate,
                studentsAlloted: bus.studentsAlloted,
                createdAt: bus.createdAt,
                updatedAt: bus.updatedAt
            };
        });

        console.log('[busController.getBuses] Sending buses:', transformedBuses.length);
        res.status(200).json(transformedBuses);
    } catch (error) {
        console.error('[busController.getBuses] Error fetching buses:', error);
        console.error('[busController.getBuses] Stack:', error.stack);
        res.status(500).json({ message: 'Server error while fetching buses', error: error.message });
    }
};
