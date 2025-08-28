import { DataTypes } from 'sequelize';
console.log('[models/Bus] Module loaded');
import { sequelize } from '../services/database.js';

const Bus = sequelize.define('Bus', {
    busNumber: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
        field: 'bus_number',
        set(value) {
            this.setDataValue('busNumber', value.trim());
        }
    },
    numberPlate: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        field: 'number_plate',
        set(value) {
            this.setDataValue('numberPlate', value.trim());
        }
    },
    driverNumber: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'driver_number',
        references: {
            model: 'drivers',
            key: 'driver_number'
        },
        set(value) {
            this.setDataValue('driverNumber', value ? value.trim() : null);
        }
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'is_active'
    },
    currentLatitude: {
        type: DataTypes.DECIMAL(10, 8),
        allowNull: true,
        field: 'current_latitude'
    },
    currentLongitude: {
        type: DataTypes.DECIMAL(11, 8),
        allowNull: true,
        field: 'current_longitude'
    },
    lastLocationUpdate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'last_location_update'
    },
    studentsAlloted: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'students_alloted'
    }
}, {
    tableName: 'buses',
    underscored: false,
    indexes: [
        { fields: ['driver_number'] },
        { unique: true, fields: ['number_plate'] }
    ]
});

export default Bus;
