import { DataTypes, QueryInterface, Sequelize } from 'sequelize';

export default {
  async up(queryInterface: QueryInterface, Sequelize: Sequelize) {
    // Enable UUID extension
    await queryInterface.sequelize.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Create user table
    await queryInterface.createTable('user', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      emailVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'email_verified',
      },
      image: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
        field: 'updated_at',
      },
    });

    // Create session table
    await queryInterface.createTable('session', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      expiresAt: {
        type: DataTypes.DATE,
        field: 'expires_at',
      },
      token: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
        field: 'updated_at',
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
        references: {
          model: 'user',
          key: 'id',
        },
      },
    });

    // Create account table
    await queryInterface.createTable('account', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      accountId: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'account_id',
      },
      providerId: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'provider_id',
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
        references: {
          model: 'user',
          key: 'id',
        },
      },
      accessToken: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'access_token',
      },
      refreshToken: {
        type: DataTypes.STRING(500),
        allowNull: true,
        field: 'refresh_token',
      },
      idToken: {
        type: DataTypes.STRING(1000),
        allowNull: true,
        field: 'id_token',
      },
      accessTokenExpiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'access_token_expires_at',
      },
      refreshTokenExpiresAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'refresh_token_expires_at',
      },
      scope: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
        field: 'updated_at',
      },
    });

    // Create verification table
    await queryInterface.createTable('verification', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      identifier: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      value: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      expiresAt: {
        type: DataTypes.DATE,
        field: 'expires_at',
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
        field: 'updated_at',
      },
    });

    // Create indexes
    await queryInterface.addIndex('session', ['user_id']);
    await queryInterface.addIndex('session', ['token']);
    await queryInterface.addIndex('session', ['expires_at']);
    await queryInterface.addIndex('account', ['user_id']);
    await queryInterface.addIndex('account', ['provider_id']);
    await queryInterface.addIndex('account', ['account_id']);
    await queryInterface.addIndex('verification', ['identifier']);
    await queryInterface.addIndex('verification', ['expires_at']);
  },

  async down(queryInterface: QueryInterface, Sequelize: Sequelize) {
    await queryInterface.dropTable('verification');
    await queryInterface.dropTable('account');
    await queryInterface.dropTable('session');
    await queryInterface.dropTable('user');
  },
};
