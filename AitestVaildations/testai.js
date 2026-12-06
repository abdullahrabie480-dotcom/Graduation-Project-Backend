const http = require("http");

const mockServer = http.createServer((req, res) => {
    let body = "";

    req.on("data", chunk => {
        body += chunk;
    });

    req.on("end", () => {
        console.log("Received data from Backend:");
        console.log("HTTP Method:", req.method);
console.log("Content-Type:", req.headers["content-type"]);

        try {
            const data = JSON.parse(body);
            console.log(data);
        } catch (error) {
            console.log("Invalid JSON received");
        }

        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
           issues: []
        }));
    });
});

mockServer.listen(9999, () => {
    console.log("Mock AI server is running on port 9999");
});