import http from "http";
import { Server } from "socket.io";

const server = http.createServer();
const io = new Server(server);

io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);
    //io.emit("connection_message", "Welcome to the Socket.IO server!");
    
    socket.on("send_message", (data) => {
        console.log("Received message:", data);
        socket.broadcast.emit("receive_message",
            {
                message: data.message,
                response: "Message received successfully"
            }
        );
    });
    socket.on("disconnect", () => {
        console.log("A user disconnected:", socket.id);
    });

});


//if the event needs to be published to all users -io
//for one person-socket
//if there are three connections ,and the first connection sends a message then it will be visible to all the other users in io,emit , and 
//it will be only visible for others execpt the one who is sending in socket.broadcast.emit
//it will be visible only for the one who sends -> socket.emit
server.listen(3000, () => {
    console.log("Socket.IO server is running on port 3000");
});