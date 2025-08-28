import { DataTypes } from 'sequelize';
console.log('[models/Driver] Module loaded');
import { sequelize } from '../services/database.js';

const Driver = sequelize.define('Driver', {
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        set(value) {
            this.setDataValue('name', value.trim());
        }
    },
    driverNumber: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
        field: 'driver_number',
        set(value) {
            this.setDataValue('driverNumber', value.trim());
        }
    },
    gender: {
        type: DataTypes.ENUM('male', 'female', 'other'),
        allowNull: false,
        set(value) {
            this.setDataValue('gender', value.toLowerCase());
        }
    },
    contact: {
        type: DataTypes.STRING,
        allowNull: false,
        set(value) {
            this.setDataValue('contact', value.trim());
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
        set(value) {
            this.setDataValue('email', value.toLowerCase().trim());
        }
    },
    busNumber: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'bus_number',
        references: {
            model: 'buses',
            key: 'bus_number'
        },
        set(value) {
            this.setDataValue('busNumber', value ? value.trim() : null);
        }
    }
}, {
    tableName: 'drivers',
    underscored: true
});

export default Driver;
