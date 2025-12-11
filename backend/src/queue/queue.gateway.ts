import { WebSocketGateway, WebSocketServer, OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*', // Izinkan semua origin untuk development
    methods: ['GET', 'POST'],
  },
  transports: ['polling','websocket'],
})
export class QueueGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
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

  // Fungsi helper (Opsional, karena Service sudah pakai server.emit langsung)
  sendQueueUpdate(data: any) {
    // PENTING: GANTI 'queue_updated' JADI 'queueUpdate'
    // Agar TvDisplay.tsx (socket.on('queueUpdate')) bisa menangkapnya
    this.server.emit('queueUpdate', data); 
  }
}