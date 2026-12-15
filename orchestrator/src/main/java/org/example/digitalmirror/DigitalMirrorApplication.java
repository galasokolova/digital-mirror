package org.example.digitalmirror;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class DigitalMirrorApplication {

    public static void main(String[] args) {

        SpringApplication.run(DigitalMirrorApplication.class, args);
    }
}