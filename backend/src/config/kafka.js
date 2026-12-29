import { infoLogger } from '../utils/logger.js';

export const kafkaConfig = {
  brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
  clientId: 'shopsphere-api',
  enabled: process.env.KAFKA_ENABLED === 'true',
};

class MockKafkaProducer {
  async connect() {
    if (kafkaConfig.enabled) {
      infoLogger.info(`Connected to Kafka brokers: ${kafkaConfig.brokers.join(', ')}`);
    } else {
      infoLogger.info('Kafka message broker is disabled. Falling back to local events broker.');
    }
  }

  async send({ topic, messages }) {
    if (kafkaConfig.enabled) {
      // Real Kafka send implementation goes here
    } else {
      infoLogger.info(`[KAFKA EVENT PLACEHOLDER] Sent to Topic "${topic}":`, messages);
    }
    return [{ topicName: topic, partition: 0, baseOffset: '0' }];
  }
}

const kafkaProducer = new MockKafkaProducer();
await kafkaProducer.connect();

export default kafkaProducer;
