import { DataTypes } from 'sequelize';
console.log('[models/Student] Module loaded');
import { sequelize } from '../services/database.js';

const Student = sequelize.define('Student', {
    prn: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
        set(value) {
            this.setDataValue('prn', value.trim());
        }
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        set(value) {
            this.setDataValue('name', value.trim());
        }
    },
    gender: {
        type: DataTypes.ENUM('male', 'female', 'other'),
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
        set(value) {
            this.setDataValue('email', value.trim());
        }
    },
    busNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'bus_number',
        references: {
            model: 'buses',
            key: 'bus_number'
        }
    },
    invitationSent: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'invitation_sent'
    }
}, {
    tableName: 'students',
    underscored: true,
    indexes: [
        { fields: ['bus_number'] },
        { fields: ['email'] }
    ],
    defaultScope: {
        attributes: {}
    }
});

export default Student;
