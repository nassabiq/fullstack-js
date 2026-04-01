// src/infrastructure/database/sequelize.config.ts
import {Sequelize} from "sequelize";
import {config} from "../../config";

export const sequelize = new Sequelize({
	dialect: "postgres",
	logging: config.NODE_ENV === "development" ? console.log : false,
	pool: {
		max: config.DB_POOL_MAX,
		min: 0,
		acquire: config.DB_CONNECTION_TIMEOUT,
		idle: config.DB_IDLE_TIMEOUT,
	},
});

export default sequelize;
