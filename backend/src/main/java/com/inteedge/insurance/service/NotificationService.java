package com.inteedge.insurance.service;

import com.inteedge.insurance.dto.NotificationDto;
import com.inteedge.insurance.entity.Notification;
import com.inteedge.insurance.entity.User;
import com.inteedge.insurance.exception.ResourceNotFoundException;
import com.inteedge.insurance.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Transactional
    public void createNotification(User user, String title, String message, String type, String link) {
        if (user == null) return;
        Notification notif = new Notification(user, title, message, type, link);
        notificationRepository.save(notif);
    }

    public List<NotificationDto.NotificationResponse> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public NotificationDto.UnreadCountResponse getUnreadCount(Long userId) {
        long count = notificationRepository.countByUserIdAndReadFalse(userId);
        return new NotificationDto.UnreadCountResponse(count);
    }

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification notif = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with ID: " + notificationId));
        if (notif.getUser().getId().equals(userId)) {
            notif.setRead(true);
            notificationRepository.save(notif);
        }
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> notifs = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        for (Notification n : notifs) {
            if (!n.isRead()) {
                n.setRead(true);
            }
        }
        notificationRepository.saveAll(notifs);
    }

    private NotificationDto.NotificationResponse mapToDto(Notification notif) {
        NotificationDto.NotificationResponse dto = new NotificationDto.NotificationResponse();
        dto.setId(notif.getId());
        dto.setTitle(notif.getTitle());
        dto.setMessage(notif.getMessage());
        dto.setType(notif.getType());
        dto.setRead(notif.isRead());
        dto.setLink(notif.getLink());
        dto.setCreatedAt(notif.getCreatedAt());
        return dto;
    }
}
