import User from './User.js';
import Driver from './Driver.js';
import Student from './Student.js';
import Bus from './Bus.js';
console.log('[models/index] Models imported');

// Define associations
console.log('[models/index] Defining associations');

// Driver to Bus relationship (one-to-one)
Driver.hasOne(Bus, { foreignKey: 'driverNumber', as: 'bus' });
Bus.belongsTo(Driver, { foreignKey: 'driverNumber', as: 'driver' });

// Driver to Bus relationship (alternative - driver can reference bus)
Driver.belongsTo(Bus, { foreignKey: 'busNumber', as: 'assignedBus' });
Bus.hasOne(Driver, { foreignKey: 'busNumber', as: 'assignedDriver' });

// Bus to Student relationship (one-to-many)
Bus.hasMany(Student, { foreignKey: 'busNumber', as: 'students' });
Student.belongsTo(Bus, { foreignKey: 'busNumber', as: 'bus' });

console.log('[models/index] Associations defined');

export { User, Driver, Student, Bus };
