import {connectNats, getNats} from "./nats-client";
import {logger} from "../../shared/utils/logger";

export class EventBus {
	private initialized = false;

	async initialize(): Promise<void> {
		if (this.initialized) return;
		await connectNats();
		this.initialized = true;
	}

	async publish(subject: string, data: unknown): Promise<void> {
		const nats = getNats();
		const payload = JSON.stringify(data);
		nats.publish(subject, payload);
		logger.debug({subject, data}, "Event Published");
	}

	async subscribe(subject: string, callback: (data: unknown) => void): Promise<void> {
		const nats = getNats();
		const subscription = nats.subscribe(subject);

		// Start listening without blocking
		(async () => {
			for await (const msg of subscription) {
				try {
					const data = JSON.parse(msg.string());
					callback(data);
				} catch (err) {
					logger.error({err, subject}, "Error processing NATS message");
				}
			}
		})();

		logger.info({subject}, "NATS subscription created");
	}
}

export const eventBus = new EventBus();
