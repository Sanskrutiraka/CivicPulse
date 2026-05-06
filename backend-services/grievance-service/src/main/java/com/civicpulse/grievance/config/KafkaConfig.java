package com.civicpulse.grievance.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.serialization.StringSerializer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.DefaultKafkaProducerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.core.ProducerFactory;
import org.springframework.kafka.support.serializer.JsonSerializer;

import java.util.HashMap;
import java.util.Map;

@Configuration
public class KafkaConfig {

    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;

    @Bean
    public ProducerFactory<String, Object> producerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        props.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, JsonSerializer.class);
        return new DefaultKafkaProducerFactory<>(props);
    }

    @Bean
    public KafkaTemplate<String, Object> kafkaTemplate() {
        return new KafkaTemplate<>(producerFactory());
    }

    @Bean public NewTopic grievanceSubmitted() { return TopicBuilder.name("grievance.submitted").partitions(3).replicas(1).build(); }
    @Bean public NewTopic grievanceStatusChanged() { return TopicBuilder.name("grievance.status-changed").partitions(3).replicas(1).build(); }
    @Bean public NewTopic grievanceAssigned() { return TopicBuilder.name("grievance.assigned").partitions(3).replicas(1).build(); }
    @Bean public NewTopic grievanceEscalated() { return TopicBuilder.name("grievance.escalated").partitions(3).replicas(1).build(); }
    @Bean public NewTopic grievanceAiOverride() { return TopicBuilder.name("grievance.ai-override").partitions(3).replicas(1).build(); }
    @Bean public NewTopic grievanceResolved() { return TopicBuilder.name("grievance.resolved").partitions(3).replicas(1).build(); }
    @Bean public NewTopic grievanceSlaBreach() { return TopicBuilder.name("grievance.sla-breach").partitions(3).replicas(1).build(); }
}
