const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Workflow = sequelize.define('Workflow', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  document_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'documents', key: 'id' },
  },
  initiated_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  approver_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending',
  },
  comments: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  step_order: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
}, {
  tableName: 'workflows',
});

module.exports = Workflow;
