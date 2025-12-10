import { WebSocketGateway, WebSocketServer, OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    // JANGAN PAKAI '*'
    // Ganti dengan alamat Frontend kamu secara spesifik
    origin: '*', 
    
    methods: ['GET', 'POST'],
    //credentials: true,
  },
  transports: ['polling','websocket'],
})
export class QueueGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  // ... (sisa kodingan ke bawah sama persis, tidak perlu diubah) ...
  @WebSocketServer()
  server: Server;

  afterInit(server: Server) {
    console.log('WebSocket Gateway Initialized!');
  }

  handleConnection(client: Socket) {
    console.log(`Client Connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client Disconnected: ${client.id}`);
  }

  sendQueueUpdate(data: any) {
    this.server.emit('queue_updated', data); 
  }
}