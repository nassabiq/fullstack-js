// src/infrastructure/database/models/User.ts
import {DataTypes, Model, Optional} from "sequelize";
import sequelize from "../sequelize.config";

interface UserAttributes {
	id: string;
	email: string;
	passwordHash: string;
	name: string;
	createdAt?: Date;
	updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, "id"> {}

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
	declare id: string;
	declare email: string;
	declare passwordHash: string;
	declare name: string;
	declare readonly createdAt: Date;
	declare readonly updatedAt: Date;
}

User.init(
	{
		id: {
			type: DataTypes.UUID,
			defaultValue: DataTypes.UUIDV4,
			primaryKey: true,
		},
		email: {
			type: DataTypes.STRING(255),
			allowNull: false,
			unique: true,
			validate: {
				isEmail: true,
			},
		},
		passwordHash: {
			type: DataTypes.STRING(255),
			allowNull: false,
			field: "password_hash",
		},
		name: {
			type: DataTypes.STRING(255),
			allowNull: false,
		},
	},
	{
		sequelize,
		modelName: "User",
		tableName: "users",
		underscored: true,
		timestamps: true,
		createdAt: "created_at",
		updatedAt: "updated_at",
	},
);

export default User;
