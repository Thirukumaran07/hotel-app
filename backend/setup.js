const fs = require("fs");
const pool = require("./db");

async function setup() {
  try {
    const schema = fs.readFileSync(__dirname + "/schema.sql", "utf8");
    await pool.query(schema);
    const result = await pool.query("SELECT COUNT(*) FROM hotels");
    if (Number(result.rows[0].count) > 0) {
      console.log("Data already there, skipping");
    } else {
      for (const h of hotels) {
        await pool.query(
          "INSERT INTO hotels (title, description, latitude, longitude, price) VALUES ($1, $2, $3, $4, $5)",
          h
        );
      }
      console.log("Dummy hotels added");
    }
  } catch (err) {
    console.log(err);
    process.exitCode = 1;
  }
  await pool.end();
}
setup();
