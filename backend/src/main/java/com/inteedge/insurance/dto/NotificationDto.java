package com.inteedge.insurance.dto;

import java.time.LocalDateTime;

public class NotificationDto {

    public static class NotificationResponse {
        private Long id;
        private String title;
        private String message;
        private String type;
        private boolean read;
        private String link;
        private LocalDateTime createdAt;

        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public boolean isRead() { return read; }
        public void setRead(boolean read) { this.read = read; }
        public String getLink() { return link; }
        public void setLink(String link) { this.link = link; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class UnreadCountResponse {
        private long unreadCount;

        public UnreadCountResponse(long unreadCount) {
            this.unreadCount = unreadCount;
        }

        public long getUnreadCount() { return unreadCount; }
        public void setUnreadCount(long unreadCount) { this.unreadCount = unreadCount; }
    }
}
