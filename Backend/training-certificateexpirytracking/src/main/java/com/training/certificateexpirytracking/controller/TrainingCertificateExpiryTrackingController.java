
package com.training.certificateexpirytracking.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.training.certificateexpirytracking.entity.TrainingCertificateExpiryTracking;
import com.training.certificateexpirytracking.service.TrainingCertificateExpiryTrackingServiceInt;

@RestController
@RequestMapping("/api/certifications")
@CrossOrigin(origins = "*")
public class TrainingCertificateExpiryTrackingController {

    @Autowired
    private TrainingCertificateExpiryTrackingServiceInt service;

    // CREATE CERTIFICATE
    @PostMapping
    public ResponseEntity<TrainingCertificateExpiryTracking> saveCertificate(
            @RequestBody TrainingCertificateExpiryTracking certificate) {

        return new ResponseEntity<>(
                service.saveCertificate(certificate),
                HttpStatus.CREATED);
    }

    // GET ALL CERTIFICATES
    @GetMapping
    public ResponseEntity<List<TrainingCertificateExpiryTracking>> getAllCertificates() {

        return ResponseEntity.ok(service.getAllCertificates());
    }

    // GET CERTIFICATE BY ID
    @GetMapping("/{id}")
    public ResponseEntity<TrainingCertificateExpiryTracking> getCertificateById(
            @PathVariable Long id) {

        return ResponseEntity.ok(service.getCertificateById(id));
    }

    // SEARCH USING THREE PARAMETERS
    @GetMapping("/search")
    public ResponseEntity<List<TrainingCertificateExpiryTracking>> getCertificateByDetails(
            @RequestParam String employeeName,
            @RequestParam String certificationName,
            @RequestParam String department) {

        return ResponseEntity.ok(
                service.getCertificateByDetails(
                        employeeName,
                        certificationName,
                        department));
    }

    // UPDATE CERTIFICATE
    @PutMapping("/{id}")
    public ResponseEntity<TrainingCertificateExpiryTracking> updateCertificate(
            @PathVariable Long id,
            @RequestBody TrainingCertificateExpiryTracking certificate) {

        return ResponseEntity.ok(
                service.updateCertificate(id, certificate));
    }

    // DELETE CERTIFICATE
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCertificate(
            @PathVariable Long id) {

        service.deleteCertificate(id);

        return ResponseEntity.ok(
                "Certificate deleted successfully");
    }
}
