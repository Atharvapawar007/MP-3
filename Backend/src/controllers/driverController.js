import { Driver, Student, User, Bus } from '../models/index.js';
import { sequelize } from '../services/database.js';
import { Op } from 'sequelize';
console.log('[driverController] Module loaded');

// ================================================================
// Add a new driver and bus allocation
// ================================================================
export const addDriver = async (req, res) => {
    try {
        console.log('[driverController.addDriver] body:', req.body);
        const { name, driverNumber, gender, contact, email, busPlate, busNumber } = req.body;

        // Basic validation
        if (!name || !driverNumber || !gender || !contact || !email || !busPlate || !busNumber) {
            return res.status(400).json({ message: 'All required fields must be provided' });
        }

        // Duplicate checks
        console.log('[driverController.addDriver] Checking duplicate driverNumber:', driverNumber);
        const existingDriver = await Driver.findOne({ where: { driverNumber } });
        if (existingDriver) {
            return res.status(409).json({ message: 'Driver with this number already exists' });
        }

        console.log('[driverController.addDriver] Checking duplicate email:', email);
        const existingEmail = await Driver.findOne({ where: { email } });
        if (existingEmail) {
            return res.status(409).json({ message: 'Driver with this email already exists' });
        }

        console.log('[driverController.addDriver] Checking bus uniqueness:', { busNumber, busPlate });
        const existingBus = await Bus.findOne({ where: { [Op.or]: [{ busNumber }, { numberPlate: busPlate }] } });
        if (existingBus) {
            return res.status(409).json({ message: 'This bus is already assigned to another driver' });
        }

        // Use a transaction to maintain consistency and avoid circular FK issues
        const result = await sequelize.transaction(async (t) => {
            // 1) Create Bus WITHOUT driverNumber (to avoid FK to non-existent driver)
            console.log('[driverController.addDriver] Creating bus (without driverNumber)');
            const createdBus = await Bus.create({
                busNumber,
                numberPlate: busPlate,
                driverNumber: null,
                isActive: false
            }, { transaction: t });

            // 2) Create Driver with busNumber
            console.log('[driverController.addDriver] Creating driver');
            const createdDriver = await Driver.create({
                name,
                driverNumber,
                gender,
                contact,
                email,
                busNumber
            }, { transaction: t });

            // 3) Update Bus with driverNumber now that driver exists
            console.log('[driverController.addDriver] Updating bus with driverNumber');
            await createdBus.update({ driverNumber }, { transaction: t });

            return { createdDriver, createdBus: await createdBus.reload({ transaction: t }) };
        });

        console.log('[driverController.addDriver] Created driver and bus:', { driverNumber, busNumber });
        res.status(201).json({
            message: 'Driver successfully allocated to bus',
            driver: result.createdDriver,
            bus: result.createdBus
        });

    } catch (error) {
        console.error('[driverController.addDriver] Error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ================================================================
// Get all drivers
// ================================================================
export const getDrivers = async (req, res) => {
    console.log('[driverController.getDrivers] Fetching all drivers');
    try {
        const drivers = await Driver.findAll({
            include: [{
                model: Bus,
                as: 'bus',
                required: false
            }]
        });
        console.log('[driverController.getDrivers] Found drivers:', drivers.length);

        // Transform each driver to match frontend expectations
        const transformedDrivers = drivers.map(d => ({
            id: d.driverNumber,
            _id: d.driverNumber,
            name: d.name,
            phone: d.contact,
            driverId: d.driverNumber,
            driverNumber: d.driverNumber,
            gender: d.gender,
            email: d.email,
            bus: d.bus ? {
                id: d.bus.busNumber,
                plateNumber: d.bus.numberPlate,
                busNumber: d.bus.busNumber
            } : null,
            createdAt: d.createdAt,
            updatedAt: d.updatedAt
        }));

        console.log('[driverController.getDrivers] Sending transformed drivers');
        res.status(200).json(transformedDrivers);
    } catch (error) {
        console.error('[driverController.getDrivers] Error:', error);
        res.status(500).json({ message: 'Server error while fetching drivers', error: error.message });
    }
};

// ================================================================
// Get a single driver by ID
// ================================================================
export const getDriverById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('[driverController.getDriverById] driverNumber:', id);
        const driver = await Driver.findOne({ 
            where: { driverNumber: id },
            include: [{
                model: Bus,
                as: 'bus',
                required: false
            }]
        });

        if (!driver) {
            return res.status(404).json({ message: 'Driver not found' });
        }

        // Transform the response to match frontend expectations
        const transformedDriver = {
            id: driver.driverNumber,
            _id: driver.driverNumber,
            name: driver.name,
            phone: driver.contact,
            driverId: driver.driverNumber,
            driverNumber: driver.driverNumber,
            gender: driver.gender,
            email: driver.email,
            bus: driver.bus ? {
                id: driver.bus.busNumber,
                plateNumber: driver.bus.numberPlate,
                busNumber: driver.bus.busNumber
            } : null,
            createdAt: driver.createdAt,
            updatedAt: driver.updatedAt
        };

        console.log('[driverController.getDriverById] Found driver, sending');
        res.status(200).json(transformedDriver);
    } catch (error) {
        console.error('[driverController.getDriverById] Error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// ================================================================
// Delete a driver and all associated students
// ================================================================
export const deleteDriver = async (req, res) => {
    console.log('[driverController.deleteDriver] Request received');
    console.log('Request params:', req.params);
    console.log('Request headers:', req.headers);
    
    try {
        const { id } = req.params; // Get the driver ID from the URL parameter
        console.log('Driver ID from params:', id);
        console.log('Type of ID:', typeof id);
        if (!id || id === 'undefined' || id === 'null') {
            console.error('Invalid driver ID - missing or undefined/null');
            return res.status(400).json({ 
                success: false,
                message: 'Invalid driver ID',
                receivedId: id
            });
        }

        console.log('[driverController.deleteDriver] Attempting to find driver with driverNumber:', id);
        const driver = await Driver.findOne({ where: { driverNumber: id } });
        if (!driver) {
            console.error('Driver not found with ID:', id);
            return res.status(404).json({ 
                success: false,
                message: 'Driver not found',
                driverId: id
            });
        }

        // Delete associated students, bus, then the driver
        console.log('[driverController.deleteDriver] Deleting students for bus number:', driver.busNumber);
        const studentsDeleted = await Student.destroy({ where: { busNumber: driver.busNumber } });
        console.log('[driverController.deleteDriver] Deleted students count:', studentsDeleted);

        console.log('[driverController.deleteDriver] Deleting bus');
        await Bus.destroy({ where: { busNumber: driver.busNumber } });

        console.log('[driverController.deleteDriver] Deleting driver row');
        await Driver.destroy({ where: { driverNumber: driver.driverNumber } });

        console.log('[driverController.deleteDriver] Driver and students deleted successfully');
        res.status(200).json({ 
            success: true,
            message: 'Driver and all associated students successfully deleted',
            driverId: id,
            studentsDeleted
        });

    } catch (error) {
        console.error('[driverController.deleteDriver] Error');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        console.error('Full error object:', JSON.stringify(error, null, 2));
        
        
        console.error('Unexpected error in deleteDriver:', error);
        res.status(500).json({ 
            success: false,
            message: 'Server error while deleting driver',
            error: {
                name: error.name,
                message: error.message,
                ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
            }
        });
    }
};

// ================================================================
// Update a driver (without changing bus assignment)
// ================================================================
export const updateDriver = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, number, gender, contact, email } = req.body;
        console.log('[driverController.updateDriver] id:', id, 'body:', req.body);

        const driver = await Driver.findOne({ where: { driverNumber: id } });
        if (!driver) {
            return res.status(404).json({ message: 'Driver not found' });
        }

        // Duplicate checks for driverNumber and email when changed
        if (typeof number !== 'undefined' && number !== driver.driverNumber) {
            const existingByNumber = await Driver.findOne({ where: { driverNumber: number } });
            if (existingByNumber && existingByNumber.driverNumber !== id) {
                return res.status(409).json({ message: 'Driver with this number already exists' });
            }
        }

        if (typeof email !== 'undefined' && email !== driver.email) {
            const existingByEmail = await Driver.findOne({ where: { email } });
            if (existingByEmail && existingByEmail.driverNumber !== id) {
                return res.status(409).json({ message: 'Driver with this email already exists' });
            }
        }

        // Apply updates (bus fields are intentionally not editable here)
        const updates = {};
        if (typeof name !== 'undefined') updates.name = name;
        if (typeof number !== 'undefined') updates.driverNumber = number;
        if (typeof gender !== 'undefined') updates.gender = gender;
        if (typeof contact !== 'undefined') updates.contact = contact;
        if (typeof email !== 'undefined') updates.email = email;

        console.log('[driverController.updateDriver] Applying updates:', updates);
        await driver.update(updates);

        const transformedDriver = {
            id: driver.driverNumber,
            _id: driver.driverNumber,
            name: driver.name,
            contact: driver.contact,
            driverNumber: driver.driverNumber,
            gender: driver.gender,
            email: driver.email,
            busNumber: driver.busNumber,
            createdAt: driver.createdAt,
            updatedAt: driver.updatedAt
        };

        console.log('[driverController.updateDriver] Update successful, sending');
        res.status(200).json({ message: 'Driver updated successfully', driver: transformedDriver });
    } catch (error) {
        console.error('[driverController.updateDriver] Error:', error);
        res.status(500).json({ message: 'Server error while updating driver', error: error.message });
    }
};
