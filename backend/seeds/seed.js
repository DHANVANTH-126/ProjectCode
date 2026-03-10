require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('../models');

const seedDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');

    await sequelize.sync({ force: true });
    console.log('Tables created.');

    const hashedPassword = await bcrypt.hash('password123', 12);

    const users = await User.bulkCreate([
      {
        name: 'System Admin',
        email: 'admin@dms.com',
        password: hashedPassword,
        role: 'admin',
        department: 'IT',
      },
      {
        name: 'John Manager',
        email: 'manager@dms.com',
        password: hashedPassword,
        role: 'manager',
        department: 'Engineering',
      },
      {
        name: 'Sarah Approver',
        email: 'approver@dms.com',
        password: hashedPassword,
        role: 'senior_approver',
        department: 'Engineering',
      },
      {
        name: 'Mike Contributor',
        email: 'contributor@dms.com',
        password: hashedPassword,
        role: 'contributor',
        department: 'Engineering',
      },
      {
        name: 'Emily Viewer',
        email: 'viewer@dms.com',
        password: hashedPassword,
        role: 'viewer',
        department: 'Marketing',
      },
      {
        name: 'External Partner',
        email: 'external@partner.com',
        password: hashedPassword,
        role: 'external',
        department: null,
      },
    ]);

    console.log(`✅ Seeded ${users.length} users.`);
    console.log('\nTest Accounts (password: password123):');
    console.log('  admin@dms.com       - System Administrator');
    console.log('  manager@dms.com     - Department Manager');
    console.log('  approver@dms.com    - Senior Approver');
    console.log('  contributor@dms.com - Contributor');
    console.log('  viewer@dms.com      - Viewer');
    console.log('  external@partner.com - External Collaborator');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
