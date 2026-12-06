const pool = require("./databaseconnect");
pool.query("SELECT * FROM users")
    .then(result => {
        console.log(result.rows);
    })
    .catch(error => {
        console.error(error.message);
    });