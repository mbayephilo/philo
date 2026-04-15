const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME     || 'cogefor',
  process.env.DB_USER     || 'cogefor_user',
  process.env.DB_PASSWORD || 'cogefor_pass',
  {
    host:    process.env.DB_HOST || 'mysql',
    port:    parseInt(process.env.DB_PORT || '3306'),
    dialect: 'mysql',
    timezone: '+01:00',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max:     10,
      min:     0,
      acquire: 30000,
      idle:    10000,
    },
    define: {
      timestamps:  true,
      underscored: true,
      createdAt:   'created_at',
      updatedAt:   'updated_at',
    },
  }
);

module.exports = sequelize;
