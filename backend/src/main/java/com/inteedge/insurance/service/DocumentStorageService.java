package com.inteedge.insurance.service;

import com.inteedge.insurance.exception.BadRequestException;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class DocumentStorageService {

    @Value("${app.upload.dir:./uploads}")
    private String uploadDir;

    private Path rootLocation;

    @PostConstruct
    public void init() {
        try {
            rootLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(rootLocation);
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize upload folder: " + e.getMessage());
        }
    }

    public String storeFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file is empty");
        }

        try {
            String originalFileName = file.getOriginalFilename();
            String cleanName = (originalFileName != null) ? Paths.get(originalFileName).getFileName().toString() : "document";
            String extension = "";
            int extIdx = cleanName.lastIndexOf('.');
            if (extIdx >= 0) {
                extension = cleanName.substring(extIdx).toLowerCase();
            }

            List<String> allowedExtensions = List.of(".pdf", ".jpg", ".jpeg", ".png", ".doc", ".docx");
            if (!extension.isEmpty() && !allowedExtensions.contains(extension)) {
                throw new BadRequestException("Unsupported file type: " + extension + ". Allowed types: PDF, JPG, JPEG, PNG, DOC, DOCX");
            }

            String storedFileName = UUID.randomUUID().toString() + extension;
            Path destinationFile = rootLocation.resolve(storedFileName).normalize().toAbsolutePath();

            if (!destinationFile.getParent().equals(rootLocation.toAbsolutePath())) {
                throw new BadRequestException("Cannot store file outside target directory");
            }

            Files.copy(file.getInputStream(), destinationFile, StandardCopyOption.REPLACE_EXISTING);
            return storedFileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file: " + e.getMessage());
        }
    }

    public Resource loadFileAsResource(String fileName) {
        try {
            Path filePath = rootLocation.resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                // If the physical file isn't on disk (e.g. seeded demo file), create a placeholder text resource
                return createFallbackResource(fileName);
            }
        } catch (MalformedURLException e) {
            throw new RuntimeException("File not found: " + fileName);
        }
    }

    private Resource createFallbackResource(String fileName) {
        try {
            Path placeholder = rootLocation.resolve(fileName);
            if (!Files.exists(placeholder)) {
                String content = "Official ESIC Insured Person Verification Document: " + fileName + "\nGenerated for InteEdge ESIC Portal Demonstration.";
                Files.writeString(placeholder, content);
            }
            return new UrlResource(placeholder.toUri());
        } catch (Exception e) {
            throw new RuntimeException("Could not create fallback document", e);
        }
    }
}
