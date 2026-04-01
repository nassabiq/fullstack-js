import {connect, ConnectionOptions, NatsConnection} from "nats";
import {config} from "../../config";
import {logger} from "../../shared/utils/logger";

let natsClient: NatsConnection | null = null;

export const connectNats = async (): Promise<NatsConnection> => {
	if (natsClient && !natsClient.isClosed()) {
		return natsClient;
	}

	const options: ConnectionOptions = {
		servers: [config.NATS_URL],
		maxReconnectAttempts: 5,
		reconnectTimeWait: 2000,
	};

	natsClient = await connect(options);

	// Run status stream listener in the background so startup does not block.
	void (async () => {
		try {
			for await (const status of natsClient!.status()) {
				switch (status.type) {
					case "disconnect":
						logger.warn("NATS Disconnected");
						break;
					case "reconnect":
						logger.info("NATS Reconnected");
						break;
					case "error":
						logger.error({error: status.data}, "NATS Error");
						break;
				}
			}
		} catch (err) {
			logger.error({error: err}, "NATS Status Listener Error");
		}
	})();

	logger.info("NATS client started");
	return natsClient;
};

export const getNats = (): NatsConnection => {
	if (!natsClient || natsClient.isClosed()) {
		throw new Error("NATS Client is not connected");
	}

	return natsClient;
};

export const disconnectNats = async (): Promise<void> => {
	if (natsClient) {
		await natsClient.close();
		natsClient = null;
	}
};
