import { Pool } from "pg";

const conndb = () => {
    try {
        const conn = new Pool({
            connectionString: String(process.env.CSTRING)
        })
        console.log("DATABASE CONNECTED")
        return conn;
    } catch (e) {
        console.error(e)
    }
}

export default conndb;