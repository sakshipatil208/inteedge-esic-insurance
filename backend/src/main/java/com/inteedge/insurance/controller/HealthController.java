package com.inteedge.insurance.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    @Autowired
    private DataSource dataSource;

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> status = new HashMap<>();
        status.put("status", "UP");
        status.put("service", "InteEdge ESIC Insurance Management Backend");
        status.put("timestamp", LocalDateTime.now().toString());
        try (Connection conn = dataSource.getConnection()) {
            status.put("database", conn.getMetaData().getDatabaseProductName());
            status.put("databaseConnected", conn.isValid(2));
        } catch (Exception e) {
            status.put("databaseConnected", false);
            status.put("databaseError", e.getMessage());
        }
        return ResponseEntity.ok(status);
    }
}
