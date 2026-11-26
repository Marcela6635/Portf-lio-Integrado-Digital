import { Sequelize } from "sequelize";
import "dotenv/config";

let banco = process.env.DB_NAME;

if (process.env.NODE_ENV === "test") {
    banco = process.env.DB_NAME_TEST;
}

export const conn = new Sequelize(
    banco,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: "localhost",
        dialect: "mysql",
        logging: false
    }
);