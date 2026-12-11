const http = require("http");

const mockServer = http.createServer((req, res) => {
    let body = "";

    if (req.method !== "POST" || req.url !== "/review") {
        res.writeHead(404, {
            "Content-Type": "application/json"
        });

        return res.end(JSON.stringify({
            status: "error",
            message: "Route not found"
        }));
    }

    req.on("data", chunk => {
        body += chunk;

        if (body.length > 1024 * 1024) {
            res.writeHead(413, {
                "Content-Type": "application/json"
            });

            res.end(JSON.stringify({
                status: "error",
                message: "Request body too large"
            }));

            req.destroy();
        }
    });

    req.on("end", () => {
        let data;

        try {
            data = JSON.parse(body);

            console.log("Received data from Backend:");
            console.log("HTTP Method:", req.method);
            console.log("Content-Type:", req.headers["content-type"]);
            console.log(data);

        } catch (error) {
            res.writeHead(400, {
                "Content-Type": "application/json"
            });

            return res.end(JSON.stringify({
                status: "error",
                message: "Invalid JSON received"
            }));
        }

        res.writeHead(200, {
            "Content-Type": "application/json"
        });

        res.end(JSON.stringify({
            status: "success",
            language: data.language,
            issues: []
        }));
    });
});

mockServer.listen(9999, () => {
    console.log("Mock AI server is running on port 9999");
});