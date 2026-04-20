'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('kriteria', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      user_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE'
      },
      nama_kriteria: {
        type: Sequelize.STRING(150),
        allowNull: false
      },
      bobot: {
        type: Sequelize.DECIMAL(5, 4),
        allowNull: false,
        comment: 'Nilai antara 0 dan 1, total semua bobot harus = 1'
      },
      tipe: {
        type: Sequelize.ENUM('benefit', 'cost'),
        allowNull: false,
        defaultValue: 'benefit'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('kriteria');
  }
};
