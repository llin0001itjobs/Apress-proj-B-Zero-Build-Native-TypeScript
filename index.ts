import http, { type IncomingMessage, type ServerResponse } from 'node:http';
interface Task {
    id: string;
    title: string;
    completed: boolean;
}
const tasks: Task[] = [
    {
        id: crypto.randomUUID(), title: 'Run native .ts without a build step',
        completed: true
    },
];
function sendJson(res: ServerResponse, status: number, data: unknown): void {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}
const server = http.createServer(async (req: IncomingMessage, res:
    ServerResponse) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`);
    if (req.method === 'GET' && url.pathname === '/tasks') {
        return sendJson(res, 200, { runtime: process.version, tasks });
    }
    if (req.method === 'POST' && url.pathname === '/tasks') {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const body = JSON.parse(Buffer.concat(chunks).toString()) as {
            title?:
            string
        };
        if (!body.title) return sendJson(res, 400, { error: 'Missing title' });
        const newTask: Task = {
            id: crypto.randomUUID(), title: body.title,
            completed: false
        };
        tasks.push(newTask);
        return sendJson(res, 201, newTask);
    }
    sendJson(res, 404, { error: 'Route not found' });
});
server.listen(3002, () => {
    console.log('Native TypeScript server running at http://localhost:3002/tasks');
});
