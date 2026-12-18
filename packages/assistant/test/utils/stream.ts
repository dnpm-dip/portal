import type { AssistantEvent } from '../../src/runtime/shared/types';

export function eventFrame(event: AssistantEvent) {
    return `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
}

export function streamResponse(frames: string[], status = 200) {
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
        start(controller) {
            for (const frame of frames) {
                controller.enqueue(encoder.encode(frame));
            }

            controller.close();
        },
    });

    return new Response(stream, {
        status,
        headers: { 'content-type': 'text/event-stream' },
    });
}

export function eventsResponse(events: AssistantEvent[]) {
    return streamResponse(events.map(eventFrame));
}
